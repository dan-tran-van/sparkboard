"use client";

import type { Conversation } from "@/types/conversation";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Plus, Trash } from "@phosphor-icons/react";

type ConversationSidebarProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
};

export function ConversationSidebar({
  open,
  onOpenChange,
  conversations,
  activeConversationId,
  onSelect,
  onCreate,
  onDelete,
}: ConversationSidebarProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[min(100vw,22rem)] overflow-hidden p-0"
      >
        <SheetHeader className="border-b border-border/60 px-4 py-4 pr-12 text-left">
          <SheetTitle>Conversations</SheetTitle>
          <SheetDescription>
            Your hardware brainstorming sessions stay on this device.
          </SheetDescription>
        </SheetHeader>

        <div className="shrink-0 border-b border-border/60 p-3">
          <Button className="w-full justify-start gap-2" onClick={onCreate}>
            <Plus className="size-4" />
            New conversation
          </Button>
        </div>

        <ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]]:overflow-x-hidden">
          <div className="min-w-0 space-y-1 p-2">
            {conversations.length === 0 ? (
              <p className="px-2 py-6 text-sm text-muted-foreground">
                No conversations yet.
              </p>
            ) : (
              conversations.map((conversation) => {
                const isActive = conversation.id === activeConversationId;
                return (
                  <div
                    key={conversation.id}
                    className={cn(
                      "group grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-1 rounded-lg border border-transparent px-2 py-2",
                      isActive && "border-border/60 bg-muted/50",
                    )}
                  >
                    <button
                      type="button"
                      className="min-w-0 overflow-hidden text-left"
                      onClick={() => {
                        onSelect(conversation.id);
                        onOpenChange(false);
                      }}
                    >
                      <p className="truncate text-sm font-medium">
                        {conversation.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {new Date(conversation.updatedAt).toLocaleString()}
                      </p>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className={cn(
                        "shrink-0 opacity-100 transition-opacity",
                        "[@media(hover:hover)]:opacity-0",
                        "[@media(hover:hover)]:group-hover:opacity-100",
                      )}
                      onClick={() => onDelete(conversation.id)}
                      aria-label={`Delete ${conversation.title}`}
                    >
                      <Trash className="size-4" />
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
