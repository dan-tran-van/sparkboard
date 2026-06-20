"use client";

import {
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useMemo } from "react";
import type { HardwareDesign } from "@/types/design";
import { HardwareConnectionEdge } from "@/components/design/hardware-connection-edge";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  hardwareDesignToFlow,
  type BlockNodeData,
} from "@/lib/diagram/hardware-design-to-flow";
import {
  chooseLayoutDirection,
  layoutFlowGraph,
} from "@/lib/diagram/layout-flow";

const typeColors: Record<string, string> = {
  input: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  controller: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  output: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  power: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  mechanical: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  other: "bg-muted text-muted-foreground",
};

const handleClassName = "!size-2 !border-border !bg-background";

function CompactHandles() {
  return (
    <>
      <Handle type="target" position={Position.Top} className={handleClassName} />
      <Handle type="source" position={Position.Bottom} className={handleClassName} />
    </>
  );
}

function ExpandedHandles() {
  return (
    <>
      <Handle type="target" position={Position.Top} className={handleClassName} />
      <Handle type="target" position={Position.Bottom} className={handleClassName} />
      <Handle type="target" position={Position.Left} className={handleClassName} />
      <Handle type="target" position={Position.Right} className={handleClassName} />
      <Handle type="source" position={Position.Top} className={handleClassName} />
      <Handle type="source" position={Position.Bottom} className={handleClassName} />
      <Handle type="source" position={Position.Left} className={handleClassName} />
      <Handle type="source" position={Position.Right} className={handleClassName} />
    </>
  );
}

function HardwareBlockNode({ data }: NodeProps<Node<BlockNodeData>>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border/70 bg-card px-3 py-2 shadow-sm",
        data.compact ? "min-w-[120px]" : "min-w-[160px] max-w-[220px]",
      )}
    >
      {data.compact ? <CompactHandles /> : <ExpandedHandles />}
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="text-xs font-semibold leading-tight">{data.label}</p>
          <Badge
            variant="secondary"
            className={cn(
              "px-1.5 py-0 text-[10px] capitalize",
              typeColors[data.type],
            )}
          >
            {data.type}
          </Badge>
        </div>
        {!data.compact && data.description ? (
          <p className="line-clamp-2 text-[11px] leading-snug text-muted-foreground">
            {data.description}
          </p>
        ) : null}
      </div>
    </div>
  );
}

const nodeTypes = {
  hardwareBlock: HardwareBlockNode,
};

const edgeTypes = {
  hardwareConnection: HardwareConnectionEdge,
};

const defaultEdgeOptions = {
  type: "hardwareConnection" as const,
  markerEnd: {
    type: MarkerType.ArrowClosed,
    width: 16,
    height: 16,
  },
};

type BlockDiagramFlowProps = {
  design: HardwareDesign;
  compact?: boolean;
  className?: string;
};

export function BlockDiagramFlow({
  design,
  compact = false,
  className,
}: BlockDiagramFlowProps) {
  const { nodes, edges } = useMemo(() => {
    const direction = chooseLayoutDirection(design, compact);
    const graph = hardwareDesignToFlow(design, {
      direction,
      showEdgeLabels: !compact,
    });
    return layoutFlowGraph(graph.nodes, graph.edges, design, direction, compact);
  }, [design, compact]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border/60 bg-muted/20",
        compact ? "h-[240px]" : "h-full min-h-[480px]",
        className,
      )}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={
          compact
            ? { padding: 0.35, minZoom: 0.4, maxZoom: 1 }
            : { padding: 0.12, minZoom: 0.35, maxZoom: 1.5 }
        }
        nodesDraggable={!compact}
        nodesConnectable={false}
        elementsSelectable={!compact}
        panOnDrag={!compact}
        zoomOnScroll={!compact}
        zoomOnPinch={!compact}
        preventScrolling={compact}
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={16} size={1} />
        {!compact ? <Controls showInteractive={false} /> : null}
      </ReactFlow>
    </div>
  );
}
