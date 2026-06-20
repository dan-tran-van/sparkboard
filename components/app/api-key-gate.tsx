"use client";

import { useState } from "react";
import { Sparkle } from "@phosphor-icons/react";
import { useApiKey } from "@/components/app/api-key-provider";
import { GitHubLink } from "@/components/app/github-link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ApiKeyGate() {
  const { setApiKey } = useApiKey();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleContinue = () => {
    if (!value.trim()) {
      setError("Please enter your OpenAI API key.");
      return;
    }
    setError(null);
    setApiKey(value);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 bg-background px-4 py-8">
      <Card className="w-full max-w-lg border-border/60 shadow-sm">
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-2 text-primary">
            <Sparkle className="size-5" weight="fill" />
            <span className="text-sm font-medium tracking-wide uppercase">
              Sparkboard
            </span>
          </div>
          <CardTitle className="text-2xl">Connect your OpenAI key</CardTitle>
          <CardDescription className="text-base leading-relaxed">
            Your key stays in your browser. This app is frontend-only and never
            sends your key to a Sparkboard server.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="api-key" className="text-sm font-medium">
              OpenAI API key
            </label>
            <Input
              id="api-key"
              type="password"
              autoComplete="off"
              placeholder="sk-..."
              value={value}
              onChange={(event) => setValue(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleContinue();
              }}
            />
            {error ? (
              <p className="text-sm text-destructive">{error}</p>
            ) : null}
          </div>
          <Button className="w-full" onClick={handleContinue}>
            Continue
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Keys are kept in session storage for this browser tab session only.
            They are not stored in IndexedDB.
          </p>
        </CardContent>
      </Card>
      <GitHubLink variant="text" />
    </div>
  );
}
