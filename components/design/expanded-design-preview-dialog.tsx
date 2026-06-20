"use client";

import type { HardwareDesign } from "@/types/design";
import { BlockDiagramFlow } from "@/components/design/block-diagram-flow";
import { ComponentList } from "@/components/design/component-list";
import {
  DesignPreviewLayout,
  DesignSummary,
} from "@/components/design/design-preview-layout";
import { DesignNotes } from "@/components/design/design-notes";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

type ExpandedDesignPreviewDialogProps = {
  design: HardwareDesign;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ExpandedDesignPreviewDialog({
  design,
  open,
  onOpenChange,
}: ExpandedDesignPreviewDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="fullscreen">
        <DialogHeader className="shrink-0 border-b border-border/60 bg-popover px-4 py-4 text-left sm:px-6">
          <DialogTitle>Hardware concept board</DialogTitle>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="space-y-6 px-4 py-4 sm:px-6">
            <DesignSummary design={design} />
            <Separator />
            <DesignPreviewLayout
              diagram={<BlockDiagramFlow design={design} />}
              diagramFirst
              details={
                <>
                  <ComponentList components={design.components} />
                  <DesignNotes
                    assumptions={design.assumptions}
                    nextSteps={design.nextSteps}
                  />
                </>
              }
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
