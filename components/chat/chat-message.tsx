"use client";

import type { ChatMessage } from "@/types/chat";
import { AssistantAnswerCard } from "@/components/chat/assistant-answer-card";
import { EmbeddedDesignPreview } from "@/components/design/embedded-design-preview";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ChatMessageProps = {
  message: ChatMessage;
};

export function ChatMessageView({ message }: ChatMessageProps) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground">
          {message.content}
        </div>
      </div>
    );
  }

  if (message.streamStatus === "error") {
    return (
      <Card className="border-destructive/30 bg-destructive/5 shadow-none">
        <CardContent className="py-4 text-sm leading-relaxed text-destructive">
          {message.errorMessage ??
            "Something went wrong while generating a response. Please try again."}
        </CardContent>
      </Card>
    );
  }

  const isStreaming = message.streamStatus === "streaming";

  return (
    <div className={cn("space-y-4", "w-full")}>
      {message.structuredAnswer ? (
        <AssistantAnswerCard
          answer={message.structuredAnswer}
          isStreaming={isStreaming}
        />
      ) : isStreaming ? (
        <AssistantAnswerCard answer={null} isStreaming />
      ) : message.content ? (
        <Card className="border-border/60 shadow-none">
          <CardContent className="py-4 text-sm leading-relaxed">
            {message.content}
          </CardContent>
        </Card>
      ) : null}

      {message.design ? (
        <EmbeddedDesignPreview design={message.design} isStreaming={isStreaming} />
      ) : null}
    </div>
  );
}
