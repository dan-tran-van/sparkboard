import dagre from "dagre";
import { Position, type Edge, type Node } from "@xyflow/react";
import type { DesignBlockType, HardwareDesign } from "@/types/design";
import type { BlockNodeData } from "@/lib/diagram/hardware-design-to-flow";

export type LayoutDirection = "TB" | "LR";

export type LayoutMetrics = {
  nodeWidth: number;
  nodeHeight: number;
  nodesep: number;
  ranksep: number;
};

const TYPE_ORDER: Record<DesignBlockType, number> = {
  power: 0,
  input: 1,
  controller: 2,
  mechanical: 2,
  other: 2,
  output: 3,
};

export function chooseLayoutDirection(
  design: HardwareDesign,
  compact: boolean,
): LayoutDirection {
  if (compact) return "TB";

  const blockCount = design.blocks.length;
  const outputCount = design.blocks.filter((b) => b.type === "output").length;

  const powerTargets = new Set<string>();
  for (const connection of design.connections) {
    const fromBlock = design.blocks.find((b) => b.id === connection.from);
    if (fromBlock?.type === "power") {
      powerTargets.add(connection.to);
    }
  }

  if (blockCount >= 5 || powerTargets.size >= 2 || outputCount >= 2) {
    return "TB";
  }

  if (blockCount <= 4 && isSimpleLinearChain(design)) {
    return "LR";
  }

  return "TB";
}

function isSimpleLinearChain(design: HardwareDesign): boolean {
  const outDegree = new Map<string, number>();
  const inDegree = new Map<string, number>();

  for (const block of design.blocks) {
    outDegree.set(block.id, 0);
    inDegree.set(block.id, 0);
  }

  for (const connection of design.connections) {
    outDegree.set(connection.from, (outDegree.get(connection.from) ?? 0) + 1);
    inDegree.set(connection.to, (inDegree.get(connection.to) ?? 0) + 1);
  }

  for (const block of design.blocks) {
    if ((outDegree.get(block.id) ?? 0) > 1) return false;
    if ((inDegree.get(block.id) ?? 0) > 1) return false;
  }

  return true;
}

export function getLayoutMetrics(
  direction: LayoutDirection,
  compact: boolean,
): LayoutMetrics {
  if (compact) {
    return {
      nodeWidth: 160,
      nodeHeight: 56,
      nodesep: 64,
      ranksep: 80,
    };
  }

  if (direction === "TB") {
    return {
      nodeWidth: 220,
      nodeHeight: 96,
      nodesep: 88,
      ranksep: 120,
    };
  }

  return {
    nodeWidth: 220,
    nodeHeight: 96,
    nodesep: 96,
    ranksep: 110,
  };
}

function applyTypeRankHints(
  graph: dagre.graphlib.Graph,
  design: HardwareDesign,
  edges: Edge[],
): void {
  for (const edge of edges) {
    const fromBlock = design.blocks.find((b) => b.id === edge.source);
    const toBlock = design.blocks.find((b) => b.id === edge.target);
    if (!fromBlock || !toBlock) continue;

    const orderGap = TYPE_ORDER[toBlock.type] - TYPE_ORDER[fromBlock.type];
    let minlen = 1;

    if (orderGap >= 2) {
      minlen = 2;
    }

    graph.setEdge(edge.source, edge.target, { minlen });
  }
}

function getHandlePositions(
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  direction: LayoutDirection,
): { sourcePosition: Position; targetPosition: Position } {
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;

  if (direction === "TB" && Math.abs(dy) >= Math.abs(dx) * 0.5) {
    return dy > 0
      ? { sourcePosition: Position.Bottom, targetPosition: Position.Top }
      : { sourcePosition: Position.Top, targetPosition: Position.Bottom };
  }

  if (direction === "LR" && Math.abs(dx) >= Math.abs(dy) * 0.5) {
    return dx > 0
      ? { sourcePosition: Position.Right, targetPosition: Position.Left }
      : { sourcePosition: Position.Left, targetPosition: Position.Right };
  }

  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0
      ? { sourcePosition: Position.Right, targetPosition: Position.Left }
      : { sourcePosition: Position.Left, targetPosition: Position.Right };
  }

  return dy > 0
    ? { sourcePosition: Position.Bottom, targetPosition: Position.Top }
    : { sourcePosition: Position.Top, targetPosition: Position.Bottom };
}

export function applyEdgeRouting(
  nodes: Node<BlockNodeData>[],
  edges: Edge[],
  metrics: LayoutMetrics,
  direction: LayoutDirection,
): Edge[] {
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));

  return edges.map((edge) => {
    const source = nodeMap.get(edge.source);
    const target = nodeMap.get(edge.target);
    if (!source || !target) return edge;

    const sourceCenterX = source.position.x + metrics.nodeWidth / 2;
    const sourceCenterY = source.position.y + metrics.nodeHeight / 2;
    const targetCenterX = target.position.x + metrics.nodeWidth / 2;
    const targetCenterY = target.position.y + metrics.nodeHeight / 2;

    const { sourcePosition, targetPosition } = getHandlePositions(
      sourceCenterX,
      sourceCenterY,
      targetCenterX,
      targetCenterY,
      direction,
    );

    return {
      ...edge,
      sourcePosition,
      targetPosition,
    };
  });
}

export function layoutFlowGraph(
  nodes: Node<BlockNodeData>[],
  edges: Edge[],
  design: HardwareDesign,
  direction: LayoutDirection,
  compact: boolean,
): { nodes: Node<BlockNodeData>[]; edges: Edge[] } {
  const metrics = getLayoutMetrics(direction, compact);
  const graph = new dagre.graphlib.Graph();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({
    rankdir: direction,
    nodesep: metrics.nodesep,
    ranksep: metrics.ranksep,
    ranker: "network-simplex",
  });

  for (const node of nodes) {
    graph.setNode(node.id, {
      width: metrics.nodeWidth,
      height: metrics.nodeHeight,
    });
  }

  for (const edge of edges) {
    graph.setEdge(edge.source, edge.target);
  }

  applyTypeRankHints(graph, design, edges);
  dagre.layout(graph);

  const laidOutNodes = nodes.map((node) => {
    const layoutNode = graph.node(node.id);
    return {
      ...node,
      position: {
        x: layoutNode.x - metrics.nodeWidth / 2,
        y: layoutNode.y - metrics.nodeHeight / 2,
      },
    };
  });

  const routedEdges = applyEdgeRouting(laidOutNodes, edges, metrics, direction);

  return { nodes: laidOutNodes, edges: routedEdges };
}
