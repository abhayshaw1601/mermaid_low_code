import dagre from '@dagrejs/dagre';
import type { CustomNode, CustomEdge } from '@/types/graph';

export function applyDagreLayout(
  nodes: CustomNode[],
  edges: CustomEdge[],
  direction: 'TB' | 'LR' | 'RL' | 'BT' = 'TB'
): CustomNode[] {
  if (nodes.length === 0) return [];

  const g = new dagre.graphlib.Graph();
  g.setGraph({
    rankdir: direction,
    ranksep: 75,
    nodesep: 55,
    marginx: 60,
    marginy: 60,
  });
  g.setDefaultEdgeLabel(() => ({}));

  // Store calculated dimensions for centering
  const nodeDimensions = new Map<string, { width: number; height: number }>();

  nodes.forEach((n) => {
    const label = n.data?.label || n.id || '';
    const isDiamond = n.data?.shape === 'diamond';
    const width = isDiamond
      ? Math.max(160, label.length * 10 + 60)
      : Math.max(140, label.length * 8.5 + 40);
    const height = isDiamond ? 90 : 54;

    nodeDimensions.set(n.id, { width, height });
    g.setNode(n.id, { width, height });
  });

  edges.forEach((e) => {
    // Only register edge if both source and target exist
    if (nodeDimensions.has(e.source) && nodeDimensions.has(e.target)) {
      g.setEdge(e.source, e.target);
    }
  });

  dagre.layout(g);

  return nodes.map((n) => {
    const pos = g.node(n.id);
    const dims = nodeDimensions.get(n.id) || { width: 150, height: 54 };
    if (!pos) return n;

    return {
      ...n,
      position: {
        x: Math.round(pos.x - dims.width / 2),
        y: Math.round(pos.y - dims.height / 2),
      },
    };
  });
}
