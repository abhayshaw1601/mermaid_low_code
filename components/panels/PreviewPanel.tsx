'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Eye,
  DownloadSimple,
  Copy,
  Check,
  X,
  ArrowsOutSimple,
  ArrowsInSimple,
  WarningCircle,
  Sparkle,
  MagnifyingGlassPlus,
  MagnifyingGlassMinus,
  ArrowsClockwise,
} from '@phosphor-icons/react';
import { useThemeStore } from '@/stores/useThemeStore';
import { THEMES } from '@/lib/themes';

interface PreviewPanelProps {
  code: string;
  isOpen: boolean;
  onToggle: () => void;
  onParseError?: (err: string | null) => void;
  height?: number;
  onResizeStart?: (e: React.MouseEvent) => void;
  isMaximized?: boolean;
  onToggleMaximize?: () => void;
}

export function PreviewPanel({
  code,
  isOpen,
  onToggle,
  onParseError,
  height = 280,
  onResizeStart,
  isMaximized = false,
  onToggleMaximize,
}: PreviewPanelProps) {
  const { theme, customTokens } = useThemeStore();
  const [svgHtml, setSvgHtml] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [internalExpanded, setInternalExpanded] = useState(false);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const containerRef = useRef<HTMLDivElement>(null);

  const effectiveMaximized = onToggleMaximize ? isMaximized : internalExpanded;
  const toggleMaximize = onToggleMaximize || (() => setInternalExpanded((prev) => !prev));

  // Debounced compilation using mermaid.render
  useEffect(() => {
    if (!isOpen || !code || !code.trim()) {
      setSvgHtml('');
      setRenderError(null);
      return;
    }

    let isMounted = true;
    const timeoutId = setTimeout(async () => {
      try {
        const mermaid = (await import('mermaid')).default;

        const activeTokens =
          theme === 'custom'
            ? customTokens
            : THEMES[theme as keyof typeof THEMES] || THEMES['dark-tech'];

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          htmlLabels: true,
          theme: 'base',
          themeVariables: {
            primaryColor: activeTokens.surface,
            primaryTextColor: activeTokens.text,
            primaryBorderColor: activeTokens.border,
            lineColor: activeTokens.edge,
            secondaryColor: activeTokens.surfaceSubtle,
            tertiaryColor: activeTokens.bg,
            edgeLabelBackground: activeTokens.surface,
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
          },
        });

        const uniqueId = `mermaid_svg_${Date.now()}`;
        const { svg } = await mermaid.render(uniqueId, code);

        // Strip restrictive max-width that Mermaid injects so SVG scales to its viewBox
        const responsiveSvg = svg
          .replace(/style="max-width:[^"]*"/gi, '')
          .replace(/max-width:\s*[\d.]+px;?/gi, '');

        if (isMounted) {
          setSvgHtml(responsiveSvg);
          setRenderError(null);
          onParseError?.(null);
        }
      } catch (err: unknown) {
        if (isMounted) {
          const errMsg = (err as Error).message || 'Failed to render Mermaid syntax.';
          setRenderError(errMsg);
          onParseError?.(errMsg);
        }
      }
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [code, theme, customTokens, isOpen, onParseError]);

  if (!isOpen) return null;

  const handleDownloadSvg = () => {
    if (!svgHtml) return;
    const blob = new Blob([svgHtml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mermaid-diagram-${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopySvg = () => {
    if (!svgHtml) return;
    navigator.clipboard.writeText(svgHtml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleZoomIn = () => {
    setZoomScale((prev) => Math.min(prev + 0.2, 2.5));
  };

  const handleZoomOut = () => {
    setZoomScale((prev) => Math.max(prev - 0.2, 0.4));
  };

  const handleResetZoom = () => {
    setZoomScale(1);
  };

  return (
    <div
      style={{ height: effectiveMaximized ? 'calc(100% - 2px)' : `${height}px` }}
      className={`border-t border-[var(--border)] bg-[var(--surface)] flex flex-col z-20 shadow-2xl transition-[height] duration-75 select-none relative ${
        effectiveMaximized ? 'absolute inset-x-0 bottom-0 top-0 h-full' : ''
      }`}
    >
      {/* Draggable Height Resize Handle */}
      <div
        onMouseDown={onResizeStart}
        onDoubleClick={toggleMaximize}
        title="Drag up/down to adjust preview height • Double-click to maximize/restore"
        className="h-2 w-full bg-[var(--border)]/70 hover:bg-[var(--accent)] active:bg-[var(--accent)] cursor-row-resize transition-colors flex items-center justify-center group shrink-0"
      >
        <div className="w-20 h-1 rounded-full bg-[var(--text-muted)] group-hover:bg-white group-active:bg-white transition-colors" />
      </div>

      {/* Header */}
      <div className="h-10 px-4 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-subtle)] shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)]">
            <Eye size={13} weight="bold" />
          </div>
          <span className="text-xs font-semibold text-[var(--text)]">
            Official Mermaid SVG Preview
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
            {effectiveMaximized ? 'Maximized' : 'Render Engine'}
          </span>
        </div>

        {/* Zoom & Action Controls */}
        <div className="flex items-center gap-1.5">
          {/* Zoom In/Out/Reset */}
          <div className="flex items-center gap-0.5 bg-[var(--surface)] p-0.5 rounded-lg border border-[var(--border)] mr-1">
            <button
              onClick={handleZoomOut}
              title="Zoom Out Preview"
              className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
            >
              <MagnifyingGlassMinus size={13} />
            </button>
            <button
              onClick={handleResetZoom}
              title="Reset Zoom (100%)"
              className="px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
            >
              {Math.round(zoomScale * 100)}%
            </button>
            <button
              onClick={handleZoomIn}
              title="Zoom In Preview"
              className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
            >
              <MagnifyingGlassPlus size={13} />
            </button>
          </div>

          <button
            onClick={handleCopySvg}
            disabled={!svgHtml}
            title="Copy SVG XML"
            className="flex items-center gap-1 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-xs text-[var(--text)] transition-colors disabled:opacity-40 cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={12} className="text-green-400" weight="bold" />
                <span className="text-[10px]">Copied</span>
              </>
            ) : (
              <>
                <Copy size={12} />
                <span className="text-[10px]">Copy SVG</span>
              </>
            )}
          </button>

          <button
            onClick={handleDownloadSvg}
            disabled={!svgHtml}
            title="Download SVG file"
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-xs text-[var(--text)] transition-colors disabled:opacity-40 cursor-pointer"
          >
            <DownloadSimple size={12} />
            <span className="text-[10px]">Download</span>
          </button>

          <button
            onClick={toggleMaximize}
            title={effectiveMaximized ? 'Restore Normal Height' : 'Maximize Preview Area'}
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
          >
            {effectiveMaximized ? <ArrowsInSimple size={14} /> : <ArrowsOutSimple size={14} />}
          </button>

          <button
            onClick={onToggle}
            title="Close Preview Drawer"
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Preview Content Area with smooth pan/scroll */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-4 flex items-center justify-center relative bg-[var(--bg)]"
      >
        {renderError ? (
          <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-xs max-w-md text-center space-y-1">
            <WarningCircle size={22} className="mx-auto" weight="fill" />
            <div className="font-semibold">Mermaid Render Error</div>
            <p className="text-[11px] opacity-80 leading-relaxed font-mono">
              {renderError}
            </p>
          </div>
        ) : svgHtml ? (
          <div
            className="transition-transform duration-150 ease-out origin-center flex items-center justify-center w-full h-full [&>svg]:max-h-full [&>svg]:max-w-full [&>svg]:h-auto [&>svg]:w-auto"
            style={{
              transform: `scale(${zoomScale})`,
            }}
            dangerouslySetInnerHTML={{ __html: svgHtml }}
          />
        ) : (
          <div className="text-xs text-[var(--text-muted)] flex items-center gap-2">
            <Sparkle size={15} className="animate-spin" />
            <span>Compiling Mermaid SVG...</span>
          </div>
        )}
      </div>
    </div>
  );
}
