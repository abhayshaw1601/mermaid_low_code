import type { CustomNode, CustomEdge, DiagramType, NodeShape } from '@/types/graph';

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
  return cleaned.replace(/&quot;/g, '"');
}

export function mermaidToGraph(code: string): ParseResult | null {
  if (!code || !code.trim()) return null;

  const lines = code
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('%%'));

  if (lines.length === 0) return null;

  let diagramType: DiagramType = 'flowchart';
  const firstLine = lines[0].toLowerCase();

  if (firstLine.startsWith('sequence') || firstLine.startsWith('sequencediagram')) {
    diagramType = 'sequence';
  } else if (firstLine.startsWith('er') || firstLine.startsWith('erdiagram')) {
    diagramType = 'er';
  } else if (firstLine.startsWith('class') || firstLine.startsWith('classdiagram')) {
    diagramType = 'classDiagram';
  }

  const nodesMap = new Map<string, { label: string; shape: NodeShape }>();
  const rawEdges: { source: string; target: string; label?: string; style?: 'solid' | 'dashed' }[] = [];

  // Regex patterns for node declarations with shapes
  // 1. Stadium: id(["label"])
  const stadiumRegex = /^([a-zA-Z0-9_]+)\(\[(.*?)\]\)$/;
  // 2. Decision: id{"label"}
  const diamondRegex = /^([a-zA-Z0-9_]+)\{(.*?)\}$/;
  // 3. Rounded: id("label")
  const roundRegex = /^([a-zA-Z0-9_]+)\((.*?)\)$/;
  // 4. Rect: id["label"]
  const rectRegex = /^([a-zA-Z0-9_]+)\[(.*?)\]$/;

  function parseNodeToken(token: string): { id: string; label: string; shape: NodeShape } | null {
    const trimmed = token.trim();

    let m = trimmed.match(stadiumRegex);
    if (m) return { id: m[1], label: cleanLabel(m[2]), shape: 'stadium' };

    m = trimmed.match(diamondRegex);
    if (m) return { id: m[1], label: cleanLabel(m[2]), shape: 'diamond' };

    m = trimmed.match(rectRegex);
    if (m) return { id: m[1], label: cleanLabel(m[2]), shape: 'rect' };

    m = trimmed.match(roundRegex);
    if (m) return { id: m[1], label: cleanLabel(m[2]), shape: 'round' };

    // Plain ID without brackets
    if (/^[a-zA-Z0-9_]+$/.test(trimmed)) {
      return { id: trimmed, label: trimmed, shape: 'rect' };
    }

    return null;
  }

  // Iterate lines starting from index 1 (skipping header)
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];

    // Check if line contains arrows: -->, -.->, ==>, ->>
    // Patterns like: A[Start] --> B[Process] or A -->|yes| B
    const edgeMatch = line.match(
      /^(.*?)\s*(?:(-->|-.->|==>|->>|-.\s*"(.*?)"\s*.\->))\s*(?:\|(.*?)\|\s*)?(.*?)$/
    );

    if (edgeMatch) {
      const leftPart = edgeMatch[1].trim();
      const arrowSymbol = edgeMatch[2].trim();
      const dashedLabel = edgeMatch[3];
      const pipeLabel = edgeMatch[4];
      const rightPart = edgeMatch[5].trim();

      const edgeLabel = cleanLabel(pipeLabel || dashedLabel || '');
      const isDashed = arrowSymbol.includes('-.');

      const parsedLeft = parseNodeToken(leftPart);
      const parsedRight = parseNodeToken(rightPart);

      if (parsedLeft) {
        if (!nodesMap.has(parsedLeft.id)) {
          nodesMap.set(parsedLeft.id, { label: parsedLeft.label, shape: parsedLeft.shape });
        }
      }

      if (parsedRight) {
        if (!nodesMap.has(parsedRight.id)) {
          nodesMap.set(parsedRight.id, { label: parsedRight.label, shape: parsedRight.shape });
        }
      }

      const srcId = parsedLeft ? parsedLeft.id : leftPart.replace(/[^a-zA-Z0-9_]/g, '');
      const tgtId = parsedRight ? parsedRight.id : rightPart.replace(/[^a-zA-Z0-9_]/g, '');

      if (srcId && tgtId) {
        if (!nodesMap.has(srcId)) nodesMap.set(srcId, { label: srcId, shape: 'rect' });
        if (!nodesMap.has(tgtId)) nodesMap.set(tgtId, { label: tgtId, shape: 'rect' });

        rawEdges.push({
          source: srcId,
          target: tgtId,
          label: edgeLabel || undefined,
          style: isDashed ? 'dashed' : 'solid',
        });
      }
    } else {
      // Standalone node declaration: A["Label"]
      const parsed = parseNodeToken(line);
      if (parsed && !nodesMap.has(parsed.id)) {
        nodesMap.set(parsed.id, { label: parsed.label, shape: parsed.shape });
      }
    }
  }

  if (nodesMap.size === 0) return null;

  // Compute hierarchical positions (simple level layout)
  const nodeLevels = new Map<string, number>();
  nodesMap.forEach((_, id) => nodeLevels.set(id, 0));

  rawEdges.forEach((edge) => {
    const srcLevel = nodeLevels.get(edge.source) ?? 0;
    const tgtLevel = nodeLevels.get(edge.target) ?? 0;
    if (tgtLevel <= srcLevel) {
      nodeLevels.set(edge.target, srcLevel + 1);
    }
  });

  const levelBuckets = new Map<number, string[]>();
  nodeLevels.forEach((lvl, id) => {
    const bucket = levelBuckets.get(lvl) || [];
    bucket.push(id);
    levelBuckets.set(lvl, bucket);
  });

  const nodes: CustomNode[] = [];
  const startX = 260;
  const startY = 80;
  const colGap = 200;
  const rowGap = 130;

  levelBuckets.forEach((nodeIds, level) => {
    const totalInRow = nodeIds.length;
    nodeIds.forEach((id, colIndex) => {
      const info = nodesMap.get(id)!;
      const xOffset = (colIndex - (totalInRow - 1) / 2) * colGap;
      nodes.push({
        id,
        type: info.shape,
        position: {
          x: Math.round(startX + xOffset),
          y: Math.round(startY + level * rowGap),
        },
        data: {
          label: info.label,
          shape: info.shape,
          diagramType,
        },
      });
    });
  });

  const edges: CustomEdge[] = rawEdges.map((e, idx) => ({
    id: `e_${e.source}_${e.target}_${idx}`,
    source: e.source,
    target: e.target,
    type: 'custom',
    label: e.label,
    animated: false,
    data: {
      style: e.style || 'solid',
      arrowType: 'arrow',
      label: e.label,
    },
  }));

  return { nodes, edges, diagramType };
}
