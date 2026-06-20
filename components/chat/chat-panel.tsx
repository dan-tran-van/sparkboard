"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Conversation } from "@/types/conversation";
import type { HardwareDesign } from "@/types/design";
import type { ChatMessage } from "@/types/chat";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessageView } from "@/components/chat/chat-message";
import { EmptyChatState } from "@/components/chat/empty-chat-state";
import { normalizePartialAnswer } from "@/lib/ai/normalize-partial";
import { OpenAIClientError } from "@/lib/ai/openai-client";
import { streamAiHardwareResponse } from "@/lib/ai/stream-ai-response";
import { shouldAllowDesignPreview } from "@/lib/ai/sanitize-ai-response";
import { normalizePartialDesign } from "@/lib/diagram/hardware-design-to-flow";
import {
  truncateTitle,
  updateConversation,
} from "@/lib/db/conversations-repository";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export type ChatStatus = "ready" | "submitted" | "streaming" | "error";

type ChatPanelProps = {
  conversation: Conversation;
  apiKey: string;
  onConversationChange: (conversation: Conversation) => void;
};

export function ChatPanel({
  conversation,
  apiKey,
  onConversationChange,
}: ChatPanelProps) {
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<ChatStatus>("ready");
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const stickToBottomRef = useRef(true);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const viewport = scrollRef.current?.querySelector(
      '[data-slot="scroll-area-viewport"]',
    );
    if (viewport) {
      viewport.scrollTo({ top: viewport.scrollHeight, behavior });
    }
  }, []);

  useEffect(() => {
    if (stickToBottomRef.current) {
      scrollToBottom(status === "streaming" ? "auto" : "smooth");
    }
  }, [conversation.messages, status, scrollToBottom]);

  const persistConversation = useCallback(
    async (nextConversation: Conversation) => {
      const saved = await updateConversation(nextConversation);
      onConversationChange(saved);
    },
    [onConversationChange],
  );

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus("ready");
  };

  const handleSubmit = async (messageText?: string) => {
    const trimmed = (messageText ?? input).trim();
    if (!trimmed || status !== "ready") return;

    setInput("");
    setStatus("submitted");
    stickToBottomRef.current = true;

    const now = new Date().toISOString();
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
      createdAt: now,
    };

    const assistantId = crypto.randomUUID();
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      streamStatus: "streaming",
      createdAt: now,
    };

    let workingConversation: Conversation = {
      ...conversation,
      title:
        conversation.messages.length === 0
          ? truncateTitle(trimmed)
          : conversation.title,
      messages: [...conversation.messages, userMessage, assistantPlaceholder],
    };

    onConversationChange(workingConversation);
    setStatus("streaming");

    const controller = new AbortController();
    abortRef.current = controller;
    const allowDesignPreview = shouldAllowDesignPreview(
      trimmed,
      conversation.messages,
    );
    let lastStreamedDesign: HardwareDesign | undefined;

    try {
      for await (const chunk of streamAiHardwareResponse({
        apiKey,
        history: conversation.messages,
        userMessage: trimmed,
        signal: controller.signal,
      })) {
        if (chunk.isComplete) {
          if (chunk.error || !chunk.parsed) {
            workingConversation = {
              ...workingConversation,
              messages: workingConversation.messages.map((message) =>
                message.id === assistantId
                  ? {
                      ...message,
                      streamStatus: "error",
                      errorMessage: chunk.error,
                      content:
                        chunk.error ??
                        "I had trouble formatting my response. Please try again.",
                    }
                  : message,
              ),
            };
            onConversationChange(workingConversation);
            await persistConversation(workingConversation);
            setStatus("error");
            return;
          }

          const parsed = chunk.parsed;
          const design = allowDesignPreview
            ? (normalizePartialDesign(parsed.design) ??
              lastStreamedDesign ??
              undefined)
            : undefined;
          workingConversation = {
            ...workingConversation,
            latestDesign: design ?? workingConversation.latestDesign,
            messages: workingConversation.messages.map((message) =>
              message.id === assistantId
                ? {
                    ...message,
                    content: parsed.answer.intro || parsed.answer.title,
                    structuredAnswer: parsed.answer,
                    design,
                    streamStatus: "complete",
                  }
                : message,
            ),
          };
          onConversationChange(workingConversation);
          await persistConversation(workingConversation);
          setStatus("ready");
          return;
        }

        const structuredAnswer =
          normalizePartialAnswer(chunk.partial?.answer) ?? undefined;
        const design = allowDesignPreview
          ? (normalizePartialDesign(chunk.partial?.design) ?? undefined)
          : undefined;
        if (design) {
          lastStreamedDesign = design;
        }

        workingConversation = {
          ...workingConversation,
          messages: workingConversation.messages.map((message) =>
            message.id === assistantId
              ? {
                  ...message,
                  content:
                    structuredAnswer?.intro ||
                    structuredAnswer?.title ||
                    message.content,
                  structuredAnswer,
                  design,
                  streamStatus: "streaming",
                }
              : message,
          ),
        };
        onConversationChange(workingConversation);
      }
    } catch (error) {
      if (controller.signal.aborted) {
        workingConversation = {
          ...workingConversation,
          messages: workingConversation.messages.map((message) =>
            message.id === assistantId
              ? {
                  ...message,
                  streamStatus: "complete",
                  content: message.content || "Generation stopped.",
                }
              : message,
          ),
        };
        onConversationChange(workingConversation);
        await persistConversation(workingConversation);
        setStatus("ready");
        return;
      }

      const errorMessage =
        error instanceof OpenAIClientError
          ? error.message
          : "Something went wrong while contacting OpenAI. Please try again.";

      workingConversation = {
        ...workingConversation,
        messages: workingConversation.messages.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                streamStatus: "error",
                errorMessage,
                content: errorMessage,
              }
            : message,
        ),
      };
      onConversationChange(workingConversation);
      await persistConversation(workingConversation);
      setStatus("error");
    } finally {
      abortRef.current = null;
    }
  };

  const hasMessages = conversation.messages.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScrollArea
        ref={scrollRef}
        className="min-h-0 flex-1"
        onWheel={() => {
          stickToBottomRef.current = false;
        }}
      >
        <div
          className={cn(
            "mx-auto w-full px-4 py-6",
            "max-w-3xl portrait:max-w-none",
          )}
        >
      {hasMessages ? (
        <div className="space-y-8">
          {conversation.messages.map((message) => (
            <ChatMessageView key={message.id} message={message} />
          ))}
        </div>
      ) : (
        <EmptyChatState onSelectPrompt={handleSubmit} />
      )}
        </div>
      </ScrollArea>

      <ChatInput
        value={input}
        onChange={setInput}
        onSubmit={() => handleSubmit()}
        onStop={handleStop}
        status={status}
      />
    </div>
  );
}
