"use client";

import { Sparkle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

const STARTER_PROMPTS = [
  "I want to design a small desk lamp that changes color based on room temperature.",
  "Help me sketch a beginner-friendly plant watering reminder for my apartment.",
  "I want a wearable that gently buzzes when I've been sitting too long.",
];

type EmptyChatStateProps = {
  onSelectPrompt: (prompt: string) => void;
};

export function EmptyChatState({ onSelectPrompt }: EmptyChatStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Sparkle className="size-6" weight="fill" />
      </div>
      <h2 className="text-2xl font-semibold tracking-tight">
        A beginner-friendly hardware idea companion
      </h2>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Describe a product or hardware idea in plain language. Sparkboard will
        help you explore a simple concept preview with block diagrams,
        components, assumptions, and next steps.
      </p>
      <div className="mt-8 grid w-full max-w-2xl gap-3">
        {STARTER_PROMPTS.map((prompt) => (
          <Button
            key={prompt}
            variant="outline"
            className="h-auto whitespace-normal px-4 py-3 text-left text-sm leading-relaxed"
            onClick={() => onSelectPrompt(prompt)}
          >
            {prompt}
          </Button>
        ))}
      </div>
    </div>
  );
}
