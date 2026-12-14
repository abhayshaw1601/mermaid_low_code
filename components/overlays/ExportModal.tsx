'use client';

import React, { useState } from 'react';
import {
  X,
  DownloadSimple,
  FileCode,
  Image as ImageIcon,
  VectorTwo,
} from '@phosphor-icons/react';
import { useGraphStore } from '@/stores/useGraphStore';
import { graphToMermaid } from '@/lib/graphToMermaid';
import { useThemeStore } from '@/stores/useThemeStore';
import { THEMES } from '@/lib/themes';
import { getMermaid } from '@/lib/mermaidClient';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const { nodes, edges, diagramType } = useGraphStore();
  const { theme } = useThemeStore();
  const [exporting, setExporting] = useState<string | null>(null);

  if (!isOpen) return null;

  const getSvgString = async (options?: { htmlLabels?: boolean }): Promise<string> => {
    const mermaid = await getMermaid();
    const code = graphToMermaid(nodes, edges, diagramType);
    const activeTokens = THEMES[theme] || THEMES.dark;

    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      htmlLabels: options?.htmlLabels ?? true,
      theme: 'base',
      themeVariables: {
        primaryColor: activeTokens.surface,
        primaryTextColor: activeTokens.text,
        primaryBorderColor: activeTokens.border,
        lineColor: activeTokens.edge,
        secondaryColor: activeTokens.surfaceSubtle,
        tertiaryColor: activeTokens.bg,
        edgeLabelBackground: activeTokens.surface,
        fontFamily:
          'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      },
    });

    const uniqueId = `export_svg_${Date.now()}`;
    const { svg } = await mermaid.render(uniqueId, code);
    return svg;
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadSvg = async () => {
    setExporting('svg');
    try {
      const svg = await getSvgString({ htmlLabels: true });
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      triggerDownload(blob, `mermaid-${diagramType}-${Date.now()}.svg`);
    } catch (err) {
      console.error('Failed to export SVG:', err);
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPng = async () => {
    setExporting('png');
    try {
      const svg = await getSvgString({ htmlLabels: false });
      const parser = new DOMParser();
      const svgDoc = parser.parseFromString(svg, 'image/svg+xml');
      const svgElement = svgDoc.documentElement;

      const viewBox = svgElement
        .getAttribute('viewBox')
        ?.trim()
        .split(/[\s,]+/)
        .map(Number);
      const hasValidViewBox =
        viewBox && viewBox.length === 4 && viewBox[2] > 0 && viewBox[3] > 0;

      const rawWidth = svgElement.getAttribute('width');
      const rawHeight = svgElement.getAttribute('height');
      const parsedWidth =
        rawWidth && !rawWidth.includes('%') ? parseFloat(rawWidth) : NaN;
      const parsedHeight =
        rawHeight && !rawHeight.includes('%') ? parseFloat(rawHeight) : NaN;

      const width =
        (hasValidViewBox ? viewBox[2] : NaN) || parsedWidth || 800;
      const height =
        (hasValidViewBox ? viewBox[3] : NaN) || parsedHeight || 600;

      svgElement.setAttribute('width', String(width));
      svgElement.setAttribute('height', String(height));
      svgElement.style.removeProperty('max-width');

      const serializedSvg = new XMLSerializer().serializeToString(svgElement);
      const svgBytes = new TextEncoder().encode(serializedSvg);
      let binary = '';
      for (let i = 0; i < svgBytes.length; i++) {
        binary += String.fromCharCode(svgBytes[i]);
      }
      const dataUrl = `data:image/svg+xml;base64,${btoa(binary)}`;

      // 2x retina scale
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(width * scale);
      canvas.height = Math.ceil(height * scale);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Could not initialize 2D canvas context.');
      }

      await new Promise<void>((resolve, reject) => {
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
              triggerDownload(blob, `mermaid-${diagramType}-${Date.now()}.png`);
              resolve();
            }, 'image/png');
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => {
          reject(new Error('Failed to load rendered SVG into Image.'));
        };
        img.src = dataUrl;
      });
    } catch (err) {
      console.error('Failed to export PNG:', err);
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadSource = () => {
    const code = graphToMermaid(nodes, edges, diagramType);
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, `diagram-${diagramType}-${Date.now()}.mmd`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--editor-accent-soft)] border border-[var(--editor-accent)]/25 flex items-center justify-center text-[var(--editor-accent)]">
              <DownloadSimple size={18} weight="bold" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text)]">
                Export Diagram
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Save diagram for presentations, docs, or web
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Export Options */}
        <div className="p-4 space-y-3">
          {/* SVG Button */}
          <button
            onClick={handleDownloadSvg}
            disabled={exporting === 'svg'}
            className="w-full flex items-center justify-between p-3 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[#10b981] text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[var(--surface)] border border-[var(--border)] group-hover:border-[#10b981] flex items-center justify-center text-[#10b981] transition-colors">
                <VectorTwo size={18} weight="bold" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--text)]">
                  Vector SVG (.svg)
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Scalable vector graphics, perfect for web, print &amp; Figma
                </div>
              </div>
            </div>
            <span className="text-xs font-mono text-[#10b981] font-semibold">
              {exporting === 'svg' ? 'Exporting...' : 'Save'}
            </span>
          </button>

          {/* PNG Button */}
          <button
            onClick={handleDownloadPng}
            disabled={exporting === 'png'}
            className="w-full flex items-center justify-between p-3 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--editor-accent)] text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[var(--surface)] border border-[var(--border)] group-hover:border-[var(--editor-accent)] flex items-center justify-center text-[var(--editor-accent)] transition-colors">
                <ImageIcon size={18} weight="bold" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--text)]">
                  High-Res PNG (.png)
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  2x resolution crisp raster image for slides &amp; Slack
                </div>
              </div>
            </div>
            <span className="text-xs font-mono text-[var(--editor-accent)] font-semibold">
              {exporting === 'png' ? 'Rendering...' : 'Save'}
            </span>
          </button>

          {/* MMD Source Button */}
          <button
            onClick={handleDownloadSource}
            className="w-full flex items-center justify-between p-3 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[#f59e0b] text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[var(--surface)] border border-[var(--border)] group-hover:border-[#f59e0b] flex items-center justify-center text-[#f59e0b] transition-colors">
                <FileCode size={18} weight="bold" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--text)]">
                  Mermaid Source (.mmd)
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Raw plain-text syntax file for Git version control
                </div>
              </div>
            </div>
            <span className="text-xs font-mono text-[#f59e0b] font-semibold">Save</span>
          </button>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[var(--border)] bg-[var(--surface-subtle)] flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] hover:bg-[var(--surface)] text-xs text-[var(--text)] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
