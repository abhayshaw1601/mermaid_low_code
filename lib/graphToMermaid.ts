import type { CustomNode, CustomEdge, DiagramType, NodeShape } from '@/types/graph';

const MERMAID_RESERVED = new Set([
  'end',
  'subgraph',
  'classdef',
  'class',
  'click',
  'style',
  'linkstyle',
  'graph',
  'flowchart',
  'sequencediagram',
  'erdiagram',
  'classdiagram',
  'direction',
  'tb',
  'bt',
  'rl',
  'lr',
  'td',
]);

function sanitizeId(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_]/g, '_');
  if (MERMAID_RESERVED.has(cleaned.toLowerCase()) || /^[0-9]/.test(cleaned)) {
    return `n_${cleaned}`;
  }
  return cleaned;
}

function escapeLabel(label: string): string {
  return label.replace(/"/g, '&quot;');
}

function shapeSyntax(shape: NodeShape, label: string): string {
  const safeLabel = `"${escapeLabel(label)}"`;
  switch (shape) {
    case 'diamond':
      return `{${safeLabel}}`;
    case 'round':
      return `(${safeLabel})`;
    case 'stadium':
      return `([${safeLabel}])`;
    case 'rect':
    default:
      return `[${safeLabel}]`;
  }
}

export function graphToMermaid(
  nodes: CustomNode[],
  edges: CustomEdge[],
  diagramType: DiagramType = 'flowchart'
): string {
  if (nodes.length === 0) {
    return diagramType === 'flowchart' ? 'flowchart TD\n  %% Add nodes to canvas' : `${diagramType}\n  %% Empty diagram`;
  }

  if (diagramType === 'sequence') {
    const lines = ['sequenceDiagram'];
    nodes.forEach((node) => {
      const id = sanitizeId(node.id);
      const label = escapeLabel(node.data?.label || node.id);
      if (node.data?.shape === 'note') {
        lines.push(`  Note over ${id}: ${label}`);
      } else {
        lines.push(`  participant ${id} as ${label}`);
      }
    });
    edges.forEach((edge) => {
      const src = sanitizeId(edge.source);
      const tgt = sanitizeId(edge.target);
      const label = edge.data?.label || (typeof edge.label === 'string' ? edge.label : '');
      const arrow = edge.data?.style === 'dashed' ? '-->>' : '->>';
      lines.push(`  ${src}${arrow}${tgt}: ${label || 'message'}`);
    });
    return lines.join('\n');
  }

  if (diagramType === 'er') {
    const lines = ['erDiagram'];
    nodes.forEach((node) => {
      const id = sanitizeId(node.id).toUpperCase();
      lines.push(`  ${id} {\n    string id PK\n    string name\n  }`);
    });
    edges.forEach((edge) => {
      const src = sanitizeId(edge.source).toUpperCase();
      const tgt = sanitizeId(edge.target).toUpperCase();
      const label = edge.data?.label || (typeof edge.label === 'string' ? edge.label : 'relates');
      lines.push(`  ${src} ||--o{ ${tgt} : "${label}"`);
    });
    return lines.join('\n');
  }

  if (diagramType === 'classDiagram') {
    const lines = ['classDiagram'];
    nodes.forEach((node) => {
      const id = sanitizeId(node.id);
      const label = escapeLabel(node.data?.label || node.id);
      lines.push(`  class ${id} {\n    +String ${label}\n  }`);
    });
    edges.forEach((edge) => {
      const src = sanitizeId(edge.source);
      const tgt = sanitizeId(edge.target);
      lines.push(`  ${src} <|-- ${tgt}`);
    });
    return lines.join('\n');
  }

  // Default: Flowchart TD
  const lines = ['flowchart TD'];

  // Node declarations
  nodes.forEach((node) => {
    const id = sanitizeId(node.id);
    const label = node.data?.label || node.id;
    const shape = (node.data?.shape || 'rect') as NodeShape;
    lines.push(`  ${id}${shapeSyntax(shape, label)}`);
  });

  // Edge declarations
  edges.forEach((edge) => {
    const src = sanitizeId(edge.source);
    const tgt = sanitizeId(edge.target);
    const style = edge.data?.style || 'solid';
    const label = edge.data?.label || (typeof edge.label === 'string' ? edge.label : '');

    let connector = '-->';
    if (style === 'dashed') {
      connector = '-.->';
    } else if (style === 'dotted') {
      connector = '-.->';
    }

    if (label) {
      if (style === 'dashed') {
        lines.push(`  ${src} -. "${escapeLabel(label)}" .-> ${tgt}`);
      } else {
        lines.push(`  ${src} -->|"${escapeLabel(label)}"| ${tgt}`);
      }
    } else {
      lines.push(`  ${src} ${connector} ${tgt}`);
    }
  });

  return lines.join('\n');
}
