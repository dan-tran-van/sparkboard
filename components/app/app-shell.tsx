"use client";

import { useCallback, useEffect, useState } from "react";
import type { Conversation } from "@/types/conversation";
import { ApiKeyGate } from "@/components/app/api-key-gate";
import { useApiKey } from "@/components/app/api-key-provider";
import { ConversationSidebar } from "@/components/app/conversation-sidebar";
import { GitHubLink } from "@/components/app/github-link";
import { ChatPanel } from "@/components/chat/chat-panel";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  createConversation,
  deleteConversation,
  listConversations,
} from "@/lib/db/conversations-repository";
import { List, Sparkle } from "@phosphor-icons/react";

export function AppShell() {
  const { apiKey, clearApiKey } = useApiKey();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] =
    useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshConversations = useCallback(async () => {
    const items = await listConversations();
    setConversations(items);
    return items;
  }, []);

  useEffect(() => {
    if (!apiKey) return;

    let cancelled = false;

    void (async () => {
      try {
        let items = await listConversations();
        if (cancelled) return;

        if (items.length === 0) {
          const created = await createConversation();
          items = [created];
        }

        setConversations(items);
        setActiveConversation(items[0] ?? null);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  const handleCreateConversation = async () => {
    const created = await createConversation();
    const items = await refreshConversations();
    setConversations(items);
    setActiveConversation(created);
    setSidebarOpen(false);
  };

  const handleDeleteConversation = async (id: string) => {
    await deleteConversation(id);
    const items = await refreshConversations();
    setConversations(items);

    if (activeConversation?.id === id) {
      if (items.length === 0) {
        const created = await createConversation();
        const nextItems = await refreshConversations();
        setConversations(nextItems);
        setActiveConversation(created);
      } else {
        setActiveConversation(items[0]);
      }
    }
  };

  const handleConversationChange = async (conversation: Conversation) => {
    setActiveConversation(conversation);
    setConversations((current) => {
      const existing = current.some((item) => item.id === conversation.id);
      if (!existing) return [conversation, ...current];
      return current
        .map((item) => (item.id === conversation.id ? conversation : item))
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
    });
  };

  if (!apiKey) {
    return <ApiKeyGate />;
  }

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-background">
      <div className="sticky top-0 z-20 shrink-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <header className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open conversations"
        >
          <List className="size-4" />
        </Button>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Sparkle className="size-4 text-primary" weight="fill" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {activeConversation?.title ?? "Sparkboard"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              A beginner-friendly hardware idea companion
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <GitHubLink />
          <Button variant="ghost" size="sm" onClick={clearApiKey}>
            Change API key
          </Button>
        </div>
        </header>

        <Separator />
      </div>

      <main className="flex min-h-0 flex-1 flex-col">
        {loading || !activeConversation ? (
          <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
            Loading conversations…
          </div>
        ) : (
          <ChatPanel
            key={activeConversation.id}
            conversation={activeConversation}
            apiKey={apiKey}
            onConversationChange={handleConversationChange}
          />
        )}
      </main>

      <ConversationSidebar
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
        conversations={conversations}
        activeConversationId={activeConversation?.id ?? null}
        onSelect={(id) => {
          const selected = conversations.find((item) => item.id === id);
          if (selected) setActiveConversation(selected);
        }}
        onCreate={() => void handleCreateConversation()}
        onDelete={(id) => void handleDeleteConversation(id)}
      />
    </div>
  );
}
