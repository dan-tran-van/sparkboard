"use client";

import type { ReactNode } from "react";
import type { HardwareDesign } from "@/types/design";
import { useContainerSize } from "@/hooks/use-container-size";
import { useOrientation } from "@/hooks/use-orientation";
import { cn } from "@/lib/utils";

type DesignPreviewLayoutProps = {
  diagram: ReactNode;
  details: ReactNode;
  className?: string;
  diagramFirst?: boolean;
};

export function DesignPreviewLayout({
  diagram,
  details,
  className,
  diagramFirst = false,
}: DesignPreviewLayoutProps) {
  const orientation = useOrientation();
  const { ref, width } = useContainerSize<HTMLDivElement>();
  const sideBySide =
    !diagramFirst && orientation === "landscape" && width >= 720;

  return (
    <div
      ref={ref}
      className={cn(
        "grid gap-6",
        sideBySide ? "grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]" : "grid-cols-1",
        className,
      )}
    >
      <div
        className={cn(
          diagramFirst ? "min-h-[480px]" : !sideBySide && "min-h-[280px]",
        )}
      >
        {diagram}
      </div>
      <div className="space-y-6">{details}</div>
    </div>
  );
}

export function DesignSummary({ design }: { design: HardwareDesign }) {
  return (
    <div className="space-y-2">
      <h2 className="text-lg font-semibold">{design.title}</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {design.summary}
      </p>
    </div>
  );
}
