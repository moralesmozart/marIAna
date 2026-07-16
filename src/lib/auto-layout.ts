import dagre from "dagre";
import type { Edge, Node } from "@xyflow/react";
import type { CardData, ConnectionData, CanvasSettings } from "./types";

export function autoLayout(
  nodes: Node<CardData>[],
  edges: Edge<ConnectionData>[],
  settings: CanvasSettings
): Node<CardData>[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: "TB",
    nodesep: settings.horizontalSpacing,
    ranksep: settings.verticalSpacing,
    marginx: 40,
    marginy: 40,
  });

  nodes.forEach((node) => {
    const width = (node.measured?.width ?? node.width ?? 280) as number;
    const height = (node.measured?.height ?? node.height ?? 120) as number;
    g.setNode(node.id, { width, height });
  });

  const skip = new Set([
    "peer",
    "dotted_line",
    "shared_leadership",
    "rotating_leadership",
    "committee",
  ]);
  edges.forEach((edge) => {
    if (edge.data?.relationshipType && skip.has(edge.data.relationshipType)) {
      return;
    }
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  return nodes.map((node) => {
    const pos = g.node(node.id);
    if (!pos) return node;
    const width = (node.measured?.width ?? node.width ?? 280) as number;
    const height = (node.measured?.height ?? node.height ?? 120) as number;
    return {
      ...node,
      position: {
        x: pos.x - width / 2,
        y: pos.y - height / 2,
      },
    };
  });
}
