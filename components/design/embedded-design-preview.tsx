"use client";

import { useState } from "react";
import type { HardwareDesign } from "@/types/design";
import { BlockDiagramFlow } from "@/components/design/block-diagram-flow";
import { ExpandedDesignPreviewDialog } from "@/components/design/expanded-design-preview-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowsOutSimple } from "@phosphor-icons/react";

type EmbeddedDesignPreviewProps = {
  design: HardwareDesign;
  isStreaming?: boolean;
  className?: string;
};

export function EmbeddedDesignPreview({
  design,
  isStreaming = false,
  className,
}: EmbeddedDesignPreviewProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Card
        className={cn(
          "overflow-hidden border-border/60 shadow-sm",
          "portrait:w-full landscape:max-w-none",
          className,
        )}
      >
        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Concept preview</Badge>
              {isStreaming ? (
                <Badge variant="outline" className="text-xs">
                  Updating…
                </Badge>
              ) : null}
            </div>
            <CardTitle className="text-base">{design.title}</CardTitle>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {design.summary}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0 gap-1.5"
            onClick={() => setOpen(true)}
          >
            <ArrowsOutSimple className="size-4" />
            Expand
          </Button>
        </CardHeader>
        <CardContent className="pb-4">
          <BlockDiagramFlow design={design} compact />
        </CardContent>
      </Card>

      <ExpandedDesignPreviewDialog
        design={design}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
