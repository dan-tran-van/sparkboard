"use client";

import type { AssistantAnswer } from "@/types/ai";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type AssistantAnswerCardProps = {
  answer: AssistantAnswer | null;
  isStreaming?: boolean;
  className?: string;
};

function SectionSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  );
}

export function AssistantAnswerCard({
  answer,
  isStreaming = false,
  className,
}: AssistantAnswerCardProps) {
  if (!answer && isStreaming) {
    return (
      <Card className={cn("border-border/60 shadow-none", className)}>
        <CardHeader className="space-y-3">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
        </CardHeader>
        <CardContent className="space-y-6">
          <SectionSkeleton />
          <SectionSkeleton />
        </CardContent>
      </Card>
    );
  }

  if (!answer) return null;

  return (
    <Card className={cn("border-border/60 shadow-none", className)}>
      <CardHeader className="space-y-3 pb-4">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-xl leading-snug">{answer.title}</CardTitle>
          {isStreaming ? (
            <Badge variant="secondary" className="shrink-0">
              Drafting…
            </Badge>
          ) : null}
        </div>
        {answer.intro ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {answer.intro}
          </p>
        ) : isStreaming ? (
          <Skeleton className="h-4 w-full" />
        ) : null}
      </CardHeader>

      <CardContent className="space-y-6">
        {answer.sections.map((section) => (
          <section key={section.id} className="space-y-2">
            <h3 className="text-sm font-semibold">{section.heading}</h3>
            {section.body ? (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {section.body}
              </p>
            ) : null}
            {section.bullets?.length ? (
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted-foreground">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        {isStreaming && answer.sections.length === 0 ? (
          <SectionSkeleton />
        ) : null}

        {answer.closingNote ? (
          <p className="rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            {answer.closingNote}
          </p>
        ) : isStreaming ? (
          <Skeleton className="h-10 w-full" />
        ) : null}
      </CardContent>
    </Card>
  );
}
