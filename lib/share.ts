import type { CustomNode, CustomEdge, DiagramType } from '@/types/graph';

export interface SharedGraphState {
  nodes: CustomNode[];
  edges: CustomEdge[];
  diagramType: DiagramType;
}

export function encodeGraphState(
  nodes: CustomNode[],
  edges: CustomEdge[],
  diagramType: DiagramType
): string {
  try {
    const payload: SharedGraphState = { nodes, edges, diagramType };
    const jsonStr = JSON.stringify(payload);
    return btoa(encodeURIComponent(jsonStr));
  } catch (err) {
    console.error('Failed to encode graph state:', err);
    return '';
  }
}

export function decodeGraphState(encoded: string): SharedGraphState | null {
  try {
    const jsonStr = decodeURIComponent(atob(encoded));
    const parsed = JSON.parse(jsonStr) as SharedGraphState;
    if (parsed && Array.isArray(parsed.nodes)) {
      return parsed;
    }
    return null;
  } catch (err) {
    console.error('Failed to decode graph state from URL:', err);
    return null;
  }
}

export function getShareableUrl(
  nodes: CustomNode[],
  edges: CustomEdge[],
  diagramType: DiagramType
): string {
  if (typeof window === 'undefined') return '';
  const hash = encodeGraphState(nodes, edges, diagramType);
  const url = new URL(window.location.href);
  url.searchParams.set('state', hash);
  return url.toString();
}
