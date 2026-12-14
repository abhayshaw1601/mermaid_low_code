import type { CustomEdge, CustomNode, ThemeTokens } from '@/types/graph';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text: string, maxCharsPerLine: number): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length === 0 || (words.length === 1 && words[0] === '')) {
    return [''];
  }
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if ((current + ' ' + word).length <= maxCharsPerLine) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function serializeEmbeddedIcon(
  iconEl: SVGSVGElement | null,
  x: number,
  y: number,
  size: number,
  color: string
): string {
  if (!iconEl) return '';
  const viewBox = iconEl.getAttribute('viewBox') || '0 0 24 24';
  const rawFill = iconEl.getAttribute('fill') || 'currentColor';
  const rawStroke = iconEl.getAttribute('stroke') || 'none';
  const strokeWidth = iconEl.getAttribute('stroke-width');
  const strokeLinecap = iconEl.getAttribute('stroke-linecap');
  const strokeLinejoin = iconEl.getAttribute('stroke-linejoin');

  const fill = rawFill === 'currentColor' ? color : rawFill;
  const stroke = rawStroke === 'currentColor' ? color : rawStroke;
  const inner = iconEl.innerHTML.replace(/currentColor/g, color);

  const attrs = [
    `x="${x.toFixed(1)}"`,
    `y="${y.toFixed(1)}"`,
    `width="${size}"`,
    `height="${size}"`,
    `viewBox="${escapeXml(viewBox)}"`,
    `fill="${escapeXml(fill)}"`,
    `stroke="${escapeXml(stroke)}"`,
    strokeWidth ? `stroke-width="${escapeXml(strokeWidth)}"` : '',
    strokeLinecap ? `stroke-linecap="${escapeXml(strokeLinecap)}"` : '',
    strokeLinejoin ? `stroke-linejoin="${escapeXml(strokeLinejoin)}"` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return `<svg ${attrs}>${inner}</svg>`;
}

function renderMultilineText(
  lines: string[],
  cx: number,
  cy: number,
  fill: string,
  fontSize = 12,
  fontWeight = 500,
  anchor: 'middle' | 'start' = 'middle'
): string {
  const lineHeight = fontSize * 1.25;
  const startY = cy - ((lines.length - 1) * lineHeight) / 2;
  const tspans = lines
    .map(
      (line, idx) =>
        `<tspan x="${cx.toFixed(1)}" y="${(startY + idx * lineHeight).toFixed(1)}">${escapeXml(line)}</tspan>`
    )
    .join('');

  return `<text text-anchor="${anchor}" dominant-baseline="central" fill="${fill}" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="${fontSize}" font-weight="${fontWeight}">${tspans}</text>`;
}

export interface CanvasSvgResult {
  svg: string;
  width: number;
  height: number;
}

export function buildCanvasSvg(
  nodes: CustomNode[],
  edges: CustomEdge[],
  tokens: ThemeTokens,
  reactFlowRoot: HTMLElement | null
): CanvasSvgResult {
  if (nodes.length === 0) {
    const emptySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="240" viewBox="0 0 480 240"><rect width="480" height="240" fill="${tokens.bg}" /><text x="240" y="120" text-anchor="middle" dominant-baseline="central" fill="${tokens.textMuted}" font-family="system-ui, sans-serif" font-size="13">Empty Canvas</text></svg>`;
    return { svg: emptySvg, width: 480, height: 240 };
  }

  const nodeBoxes = new Map<
    string,
    {
      x: number;
      y: number;
      w: number;
      h: number;
      el: HTMLElement | null;
      iconEl: SVGSVGElement | null;
    }
  >();

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const node of nodes) {
    const el = reactFlowRoot?.querySelector(
      `.react-flow__node[data-id="${CSS.escape(node.id)}"]`
    ) as HTMLElement | null;
    const w = el?.offsetWidth || node.measured?.width || 140;
    const h = el?.offsetHeight || node.measured?.height || 46;
    const x = node.position.x;
    const y = node.position.y;
    const iconEl = (el?.querySelector('svg[data-node-icon]') as SVGSVGElement | null) ?? null;

    nodeBoxes.set(node.id, { x, y, w, h, el, iconEl });

    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + w);
    maxY = Math.max(maxY, y + h);
  }

  // Collect edge paths & expand bounds if curves swing wider
  const edgeMarkups: string[] = [];
  for (const edge of edges) {
    const pathEl = reactFlowRoot?.querySelector(
      `.react-flow__edge[data-id="${CSS.escape(edge.id)}"] path.react-flow__edge-path`
    ) as SVGPathElement | null;

    let d = pathEl?.getAttribute('d') || '';
    let mx = 0;
    let my = 0;

    if (pathEl) {
      try {
        const bbox = pathEl.getBBox();
        if (bbox.width > 0 || bbox.height > 0) {
          minX = Math.min(minX, bbox.x);
          minY = Math.min(minY, bbox.y);
          maxX = Math.max(maxX, bbox.x + bbox.width);
          maxY = Math.max(maxY, bbox.y + bbox.height);
        }
        const len = pathEl.getTotalLength();
        const pt = pathEl.getPointAtLength(len / 2);
        mx = pt.x;
        my = pt.y;
      } catch {
        // Ignore getBBox errors if detached
      }
    }

    if (!d) {
      const src = nodeBoxes.get(edge.source);
      const tgt = nodeBoxes.get(edge.target);
      if (!src || !tgt) continue;
      const sx = src.x + src.w / 2;
      const sy = src.y + src.h;
      const tx = tgt.x + tgt.w / 2;
      const ty = tgt.y;
      const cy = (sy + ty) / 2;
      d = `M ${sx} ${sy} C ${sx} ${cy}, ${tx} ${cy}, ${tx} ${ty}`;
      mx = (sx + tx) / 2;
      my = cy;
    }

    const isDashed = edge.data?.style === 'dashed' || edge.animated;
    edgeMarkups.push(
      `<path d="${escapeXml(d)}" fill="none" stroke="${tokens.edge}" stroke-width="2" ${
        isDashed ? 'stroke-dasharray="6 4"' : ''
      } marker-end="url(#canvas-arrow)" />`
    );

    const edgeLabel =
      (edge.data?.label as string) ||
      (typeof edge.label === 'string' ? edge.label : '');
    if (edgeLabel) {
      const pillW = Math.max(38, edgeLabel.length * 7 + 16);
      const pillH = 22;
      edgeMarkups.push(
        `<g>` +
          `<rect x="${(mx - pillW / 2).toFixed(1)}" y="${(my - pillH / 2).toFixed(1)}" width="${pillW}" height="${pillH}" rx="11" fill="${tokens.surface}" stroke="${tokens.border}" stroke-width="1" />` +
          renderMultilineText([edgeLabel], mx, my, tokens.text, 11, 500) +
          `</g>`
      );
    }
  }

  const padding = 48;
  const vbX = Math.floor(minX - padding);
  const vbY = Math.floor(minY - padding);
  const width = Math.ceil(maxX - minX + padding * 2);
  const height = Math.ceil(maxY - minY + padding * 2);

  const nodeMarkups: string[] = [];
  for (const node of nodes) {
    const box = nodeBoxes.get(node.id);
    if (!box) continue;
    const { x, y, w, h, iconEl } = box;
    const shape = node.data?.shape || 'rect';
    const fill = node.data?.color || tokens.surface;
    const label = node.data?.label || node.id;

    if (shape === 'diamond') {
      const points = `${x + w / 2},${y + 3} ${x + w - 3},${y + h / 2} ${x + w / 2},${y + h - 3} ${x + 3},${y + h / 2}`;
      const lines = wrapLines(label, 14);
      nodeMarkups.push(
        `<g>` +
          `<polygon points="${points}" fill="${fill}" stroke="${tokens.border}" stroke-width="1.5" />` +
          renderMultilineText(lines, x + w / 2, y + h / 2, tokens.text, 12, 600) +
          `</g>`
      );
      continue;
    }

    if (shape === 'round') {
      const r = Math.min(w, h) / 2 - 1;
      const cx = x + w / 2;
      const cy = y + h / 2;
      const lines = wrapLines(label, 14);
      const hasIcon = Boolean(iconEl);
      const iconMarkup = hasIcon
        ? serializeEmbeddedIcon(iconEl, cx - 9, cy - (lines.length * 7 + 14), 18, tokens.text)
        : '';
      const textCy = hasIcon ? cy + 9 : cy;
      nodeMarkups.push(
        `<g>` +
          `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" stroke="${tokens.border}" stroke-width="1.5" />` +
          iconMarkup +
          renderMultilineText(lines, cx, textCy, tokens.text, 12, 500) +
          `</g>`
      );
      continue;
    }

    if (shape === 'stadium') {
      const rx = h / 2;
      const hasIcon = Boolean(iconEl);
      const textWidthEst = label.length * 6.8;
      const contentW = (hasIcon ? 22 : 0) + textWidthEst;
      const startX = x + w / 2 - contentW / 2;
      const iconMarkup = hasIcon
        ? serializeEmbeddedIcon(iconEl, startX, y + h / 2 - 7.5, 15, tokens.text)
        : '';
      const textX = hasIcon ? startX + 21 : x + w / 2;
      nodeMarkups.push(
        `<g>` +
          `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx.toFixed(1)}" fill="${fill}" stroke="${tokens.border}" stroke-width="1.5" />` +
          iconMarkup +
          renderMultilineText([label], textX, y + h / 2, tokens.text, 12, 600, hasIcon ? 'start' : 'middle') +
          `</g>`
      );
      continue;
    }

    if (shape === 'note') {
      const lines = wrapLines(label, 22);
      nodeMarkups.push(
        `<g>` +
          `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${tokens.surfaceSubtle}" stroke="${tokens.border}" stroke-width="1.5" />` +
          `<rect x="${x}" y="${y}" width="4" height="${h}" rx="2" fill="${tokens.accent}" />` +
          renderMultilineText(lines, x + w / 2 + 2, y + h / 2, tokens.text, 12, 500) +
          `</g>`
      );
      continue;
    }

    // Rect, Actor, Entity, Class (and Icon nodes)
    const hasIcon = Boolean(iconEl);
    const lines = wrapLines(label, hasIcon ? 20 : 24);
    const iconBoxSize = 28;
    const iconBoxX = x + 12;
    const iconBoxY = y + h / 2 - iconBoxSize / 2;
    const iconMarkup = hasIcon
      ? `<rect x="${iconBoxX}" y="${iconBoxY.toFixed(1)}" width="${iconBoxSize}" height="${iconBoxSize}" rx="6" fill="${tokens.surfaceSubtle}" stroke="${tokens.border}" stroke-width="1" />` +
        serializeEmbeddedIcon(iconEl, iconBoxX + 6, iconBoxY + 6, 16, tokens.text)
      : '';
    const textX = hasIcon ? iconBoxX + iconBoxSize + 10 : x + w / 2;

    nodeMarkups.push(
      `<g>` +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="${tokens.border}" stroke-width="1.5" />` +
        iconMarkup +
        renderMultilineText(
          lines,
          textX,
          y + h / 2,
          tokens.text,
          12,
          500,
          hasIcon ? 'start' : 'middle'
        ) +
        `</g>`
    );
  }

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${vbX} ${vbY} ${width} ${height}">` +
    `<defs>` +
    `<marker id="canvas-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">` +
    `<path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="${tokens.edge}" />` +
    `</marker>` +
    `<pattern id="canvas-dots" width="24" height="24" patternUnits="userSpaceOnUse">` +
    `<circle cx="12" cy="12" r="1.1" fill="${tokens.border}" />` +
    `</pattern>` +
    `</defs>` +
    `<rect x="${vbX}" y="${vbY}" width="${width}" height="${height}" fill="${tokens.bg}" />` +
    `<rect x="${vbX}" y="${vbY}" width="${width}" height="${height}" fill="url(#canvas-dots)" />` +
    `<g>${edgeMarkups.join('')}</g>` +
    `<g>${nodeMarkups.join('')}</g>` +
    `</svg>`;

  return { svg, width, height };
}

export async function renderSvgToPngBlob(
  svgString: string,
  width: number,
  height: number,
  scale = 2
): Promise<Blob> {
  const bytes = new TextEncoder().encode(svgString);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const dataUrl = `data:image/svg+xml;base64,${btoa(binary)}`;

  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context.');
  }

  return new Promise<Blob>((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      try {
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Canvas toBlob returned null.'));
            return;
          }
          resolve(blob);
        }, 'image/png');
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Failed to load canvas SVG for PNG export.'));
    img.src = dataUrl;
  });
}

export function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
