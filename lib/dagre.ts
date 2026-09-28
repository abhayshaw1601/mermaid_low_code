import dagre from '@dagrejs/dagre';
import type { CustomNode, CustomEdge } from '@/types/graph';

export function applyDagreLayout(
  nodes: CustomNode[],
  edges: CustomEdge[],
  direction: 'TB' | 'LR' = 'TB'
): CustomNode[] {
  if (nodes.length === 0) return [];

  const g = new dagre.graphlib.Graph();
  g.setGraph({
    rankdir: direction,
    ranksep: 90,
    nodesep: 70,
    marginx: 40,
    marginy: 40,
  });
  g.setDefaultEdgeLabel(() => ({}));

  nodes.forEach((n) => {
    g.setNode(n.id, { width: 170, height: 60 });
  });

  edges.forEach((e) => {
    g.setEdge(e.source, e.target);
  });

  dagre.layout(g);

  return nodes.map((n) => {
    const pos = g.node(n.id);
    if (!pos) return n;
    return {
      ...n,
      position: {
        x: Math.round(pos.x - 85),
        y: Math.round(pos.y - 30),
      },
    };
  });
}
