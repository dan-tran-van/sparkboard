"use client";

import { ArrowUp, Stop } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ChatStatus } from "@/components/chat/chat-panel";

type ChatInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  status: ChatStatus;
  placeholder?: string;
};

export function ChatInput({
  value,
  onChange,
  onSubmit,
  onStop,
  status,
  placeholder = "Describe a hardware or product idea…",
}: ChatInputProps) {
  const isBusy = status === "submitted" || status === "streaming";
  const canSend = value.trim().length > 0 && status === "ready";

  return (
    <div className="border-t border-border/60 bg-background/95 px-4 py-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex w-full max-w-3xl items-end gap-2">
        <Textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          rows={1}
          className="min-h-[52px] max-h-40 resize-none"
          disabled={status === "submitted"}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              if (canSend) onSubmit();
            }
          }}
        />
        {isBusy ? (
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="size-11 shrink-0"
            onClick={onStop}
            aria-label="Stop generating"
          >
            <Stop className="size-4" weight="fill" />
          </Button>
        ) : (
          <Button
            type="button"
            size="icon"
            className="size-11 shrink-0"
            disabled={!canSend}
            onClick={onSubmit}
            aria-label="Send message"
          >
            <ArrowUp className="size-4" />
          </Button>
        )}
      </div>
      <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-muted-foreground">
        Sparkboard provides concept sketches, not production-ready engineering
        designs.
      </p>
    </div>
  );
}
