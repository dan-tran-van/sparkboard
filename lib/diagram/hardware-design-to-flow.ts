import type { Edge, Node } from "@xyflow/react";
import type { DeepPartial } from "partial-zod";
import type { HardwareDesign } from "@/types/design";
import {
  dedupeConnectionKey,
  formatBlockDescription,
  formatBlockLabel,
  formatEdgeLabel,
} from "@/lib/diagram/format-diagram-labels";
import type { HardwareConnectionEdgeData } from "@/lib/diagram/format-diagram-labels";
import type { LayoutDirection } from "@/lib/diagram/layout-flow";

export type BlockNodeData = {
  label: string;
  type: string;
  description: string;
  layoutDirection: LayoutDirection;
  compact: boolean;
};

export type FlowOptions = {
  direction: LayoutDirection;
  showEdgeLabels: boolean;
};

export function hardwareDesignToFlow(
  design: HardwareDesign,
  options: FlowOptions,
): {
  nodes: Node<BlockNodeData>[];
  edges: Edge[];
} {
  const seenConnections = new Set<string>();

  const nodes: Node<BlockNodeData>[] = design.blocks.map((block) => ({
    id: block.id,
    type: "hardwareBlock",
    data: {
      label: formatBlockLabel(block.label),
      type: block.type,
      description: formatBlockDescription(block.description),
      layoutDirection: options.direction,
      compact: !options.showEdgeLabels,
    },
    position: { x: 0, y: 0 },
  }));

  const edges: Edge[] = [];

  for (const [index, connection] of design.connections.entries()) {
    const key = dedupeConnectionKey(connection.from, connection.to);
    if (seenConnections.has(key)) {
      continue;
    }
    seenConnections.add(key);

    const formattedLabel = formatEdgeLabel(connection.label);
    const edgeData: HardwareConnectionEdgeData = {
      label: formattedLabel,
      showLabel: options.showEdgeLabels && Boolean(formattedLabel),
    };

    edges.push({
      id: `${connection.from}-${connection.to}-${index}`,
      source: connection.from,
      target: connection.to,
      type: "hardwareConnection",
      data: edgeData,
    });
  }

  return { nodes, edges };
}

export function isUsableDesign(
  design: Partial<HardwareDesign> | undefined,
): design is HardwareDesign {
  return Boolean(
    design?.title &&
      design.summary &&
      Array.isArray(design.blocks) &&
      design.blocks.length > 0,
  );
}

export function normalizePartialDesign(
  design: DeepPartial<HardwareDesign> | undefined,
): HardwareDesign | null {
  if (!design?.title || !design.summary) return null;

  const blocks = (design.blocks ?? []).filter(
    (block): block is HardwareDesign["blocks"][number] =>
      Boolean(block?.id && block?.label && block?.type && block?.description),
  );

  if (blocks.length === 0) return null;

  return {
    title: design.title,
    summary: design.summary,
    blocks,
    connections: (design.connections ?? []).filter(
      (connection): connection is HardwareDesign["connections"][number] =>
        Boolean(connection?.from && connection?.to),
    ),
    components: (design.components ?? []).filter(
      (component): component is HardwareDesign["components"][number] =>
        Boolean(component?.name && component?.purpose),
    ),
    assumptions: design.assumptions ?? [],
    nextSteps: design.nextSteps ?? [],
  };
}
