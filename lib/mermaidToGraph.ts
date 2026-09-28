import type { CustomNode, CustomEdge, DiagramType, NodeShape } from '@/types/graph';
import { applyDagreLayout } from './dagre';

interface ParseResult {
  nodes: CustomNode[];
  edges: CustomEdge[];
  diagramType: DiagramType;
}

function cleanLabel(raw: string): string {
  let cleaned = raw.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.substring(1, cleaned.length - 1);
  }
  return cleaned.replace(/&quot;/g, '"').trim();
}

function parseNodeToken(token: string): { id: string; label: string; shape: NodeShape } | null {
  const trimmed = token.trim();
  if (!trimmed) return null;

  // 1. Database / cylinder: id[("label")] or id[(label)]
  const cylinderMatch = trimmed.match(/^([a-zA-Z0-9_\-.]+)\s*\[\(\s*(.*?)\s*\)\]$/);
  if (cylinderMatch) {
    return { id: cylinderMatch[1], label: cleanLabel(cylinderMatch[2]), shape: 'entity' };
  }

  // 2. Stadium: id(["label"]) or id([label])
  const stadiumMatch = trimmed.match(/^([a-zA-Z0-9_\-.]+)\s*\(\[\s*(.*?)\s*\]\)$/);
  if (stadiumMatch) {
    return { id: stadiumMatch[1], label: cleanLabel(stadiumMatch[2]), shape: 'stadium' };
  }

  // 3. Double-circle / Circle: id(("label")) or id((label))
  const circleMatch = trimmed.match(/^([a-zA-Z0-9_\-.]+)\s*\(\(\s*(.*?)\s*\)\)$/);
  if (circleMatch) {
    return { id: circleMatch[1], label: cleanLabel(circleMatch[2]), shape: 'round' };
  }

  // 4. Decision Diamond: id{"label"} or id{label} or id{{"label"}}
  const diamondMatch = trimmed.match(/^([a-zA-Z0-9_\-.]+)\s*\{+\s*(.*?)\s*\}+$/);
  if (diamondMatch) {
    return { id: diamondMatch[1], label: cleanLabel(diamondMatch[2]), shape: 'diamond' };
  }

  // 5. Rounded rect: id("label") or id(label)
  const roundMatch = trimmed.match(/^([a-zA-Z0-9_\-.]+)\s*\(\s*(.*?)\s*\)$/);
  if (roundMatch) {
    return { id: roundMatch[1], label: cleanLabel(roundMatch[2]), shape: 'round' };
  }

  // 6. Rect: id["label"] or id[label]
  const rectMatch = trimmed.match(/^([a-zA-Z0-9_\-.]+)\s*\[\s*(.*?)\s*\]$/);
  if (rectMatch) {
    return { id: rectMatch[1], label: cleanLabel(rectMatch[2]), shape: 'rect' };
  }

  // 7. Plain identifier without brackets: id
  if (/^[a-zA-Z0-9_\-.]+$/.test(trimmed)) {
    return { id: trimmed, label: trimmed, shape: 'rect' };
  }

  return null;
}

export function mermaidToGraph(code: string): ParseResult | null {
  if (!code || !code.trim()) return null;

  const lines = code
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('%%'));

  if (lines.length === 0) return null;

  let diagramType: DiagramType = 'flowchart';
  let direction: 'TB' | 'LR' | 'RL' | 'BT' = 'TB';

  const firstLine = lines[0].toLowerCase();

  if (firstLine.startsWith('sequence') || firstLine.startsWith('sequencediagram')) {
    diagramType = 'sequence';
  } else if (firstLine.startsWith('er') || firstLine.startsWith('erdiagram')) {
    diagramType = 'er';
  } else if (firstLine.startsWith('class') || firstLine.startsWith('classdiagram')) {
    diagramType = 'classDiagram';
  }

  // Extract direction (TB, TD, LR, RL, BT)
  if (firstLine.includes('lr')) direction = 'LR';
  else if (firstLine.includes('rl')) direction = 'RL';
  else if (firstLine.includes('bt')) direction = 'BT';
  else if (firstLine.includes('td') || firstLine.includes('tb')) direction = 'TB';

  const nodesMap = new Map<string, { label: string; shape: NodeShape }>();
  const rawEdges: { source: string; target: string; label?: string; style?: 'solid' | 'dashed' }[] = [];

  // Arrow regex matching Mermaid connectors:
  // -->, -.->, ==> , ->>, -- text -->, -. text .->, -->|text|
  const arrowDelimiterRegex = /\s*(?:(-->|-.->|==>|->>|--\s*(?:".*?"|[^-\n]+?)\s*-->|-\.\s*(?:".*?"|[^.\n]+?)\s*\.->))\s*(?:\|(.*?)\|)?\s*/g;

  // Process lines starting from line 1 (skipping header)
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];

    // Check for inline direction directive: direction LR, etc.
    const dirMatch = line.match(/^direction\s+(TB|TD|LR|RL|BT)$/i);
    if (dirMatch) {
      const d = dirMatch[1].toUpperCase();
      direction = d === 'TD' ? 'TB' : (d as 'TB' | 'LR' | 'RL' | 'BT');
      continue;
    }

    // Skip subgraph declarations and closing end keywords
    if (line.toLowerCase().startsWith('subgraph') || line.toLowerCase() === 'end') {
      continue;
    }

    // Reset delimiter regex index
    arrowDelimiterRegex.lastIndex = 0;

    // Check if line contains arrows
    if (arrowDelimiterRegex.test(line)) {
      arrowDelimiterRegex.lastIndex = 0;

      // Extract all tokens separated by arrows
      const parts: string[] = [];
      const edgeInfos: { arrow: string; pipeLabel?: string }[] = [];

      let lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = arrowDelimiterRegex.exec(line)) !== null) {
        parts.push(line.substring(lastIndex, match.index).trim());
        edgeInfos.push({
          arrow: match[1],
          pipeLabel: match[2],
        });
        lastIndex = arrowDelimiterRegex.lastIndex;
      }
      parts.push(line.substring(lastIndex).trim());

      // Pair each adjacent token into an edge: parts[j] -> parts[j+1]
      for (let j = 0; j < parts.length - 1; j++) {
        const leftPart = parts[j];
        const rightPart = parts[j + 1];
        const info = edgeInfos[j];

        if (!leftPart || !rightPart) continue;

        const parsedLeft = parseNodeToken(leftPart);
        const parsedRight = parseNodeToken(rightPart);

        const srcId = parsedLeft ? parsedLeft.id : leftPart.replace(/[^a-zA-Z0-9_\-.]/g, '');
        const tgtId = parsedRight ? parsedRight.id : rightPart.replace(/[^a-zA-Z0-9_\-.]/g, '');

        if (!srcId || !tgtId) continue;

        if (parsedLeft && !nodesMap.has(srcId)) {
          nodesMap.set(srcId, { label: parsedLeft.label, shape: parsedLeft.shape });
        } else if (!nodesMap.has(srcId)) {
          nodesMap.set(srcId, { label: srcId, shape: 'rect' });
        }

        if (parsedRight && !nodesMap.has(tgtId)) {
          nodesMap.set(tgtId, { label: parsedRight.label, shape: parsedRight.shape });
        } else if (!nodesMap.has(tgtId)) {
          nodesMap.set(tgtId, { label: tgtId, shape: 'rect' });
        }

        // Determine edge label and style
        let edgeLabel = info?.pipeLabel ? cleanLabel(info.pipeLabel) : '';
        const arrow = info?.arrow || '-->';
        const isDashed = arrow.includes('-.');

        // Check if label was inside dashed arrow: -. "label" .->
        if (!edgeLabel) {
          const dashedLabelMatch = arrow.match(/-\.\s*["']?(.*?)["']?\s*\.->/);
          if (dashedLabelMatch) {
            edgeLabel = cleanLabel(dashedLabelMatch[1]);
          } else {
            const solidLabelMatch = arrow.match(/--\s*["']?(.*?)["']?\s*-->/);
            if (solidLabelMatch) {
              edgeLabel = cleanLabel(solidLabelMatch[1]);
            }
          }
        }

        rawEdges.push({
          source: srcId,
          target: tgtId,
          label: edgeLabel || undefined,
          style: isDashed ? 'dashed' : 'solid',
        });
      }
    } else {
      // Standalone node declaration: A["Label"] or class definitions
      const parsed = parseNodeToken(line);
      if (parsed && !nodesMap.has(parsed.id)) {
        nodesMap.set(parsed.id, { label: parsed.label, shape: parsed.shape });
      }
    }
  }

  if (nodesMap.size === 0) return null;

  // Build raw nodes array
  const rawNodes: CustomNode[] = [];
  nodesMap.forEach((info, id) => {
    rawNodes.push({
      id,
      type: info.shape,
      position: { x: 0, y: 0 },
      data: {
        label: info.label,
        shape: info.shape,
        diagramType,
      },
    });
  });

  // Build custom edges array
  const edges: CustomEdge[] = rawEdges.map((e, idx) => ({
    id: `e_${e.source}_${e.target}_${idx}`,
    source: e.source,
    target: e.target,
    type: 'custom',
    label: e.label,
    animated: e.style === 'dashed',
    data: {
      style: e.style || 'solid',
      arrowType: 'arrow',
      label: e.label,
    },
  }));

  // Apply Dagre layout (same engine used by official Mermaid) to arrange nodes cleanly
  const layoutedNodes = applyDagreLayout(rawNodes, edges, direction);

  return { nodes: layoutedNodes, edges, diagramType };
}
