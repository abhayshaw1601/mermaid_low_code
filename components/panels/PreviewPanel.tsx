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
} from '@phosphor-icons/react';
import { useThemeStore } from '@/stores/useThemeStore';
import { THEMES } from '@/lib/themes';

interface PreviewPanelProps {
  code: string;
  isOpen: boolean;
  onToggle: () => void;
  onParseError?: (err: string | null) => void;
}

export function PreviewPanel({
  code,
  isOpen,
  onToggle,
  onParseError,
}: PreviewPanelProps) {
  const { theme, customTokens } = useThemeStore();
  const [svgHtml, setSvgHtml] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

        if (isMounted) {
          setSvgHtml(svg);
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

  return (
    <div
      className={`border-t border-[var(--border)] bg-[var(--surface)] flex flex-col z-20 shadow-2xl transition-all duration-200 select-none ${
        isExpanded ? 'h-96' : 'h-64'
      }`}
    >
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
            Render Engine
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopySvg}
            disabled={!svgHtml}
            title="Copy SVG XML"
            className="flex items-center gap-1 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-xs text-[var(--text)] transition-colors disabled:opacity-40"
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
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-xs text-[var(--text)] transition-colors disabled:opacity-40"
          >
            <DownloadSimple size={12} />
            <span className="text-[10px]">Download</span>
          </button>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Collapse Height' : 'Expand Height'}
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
          >
            {isExpanded ? <ArrowsInSimple size={14} /> : <ArrowsOutSimple size={14} />}
          </button>

          <button
            onClick={onToggle}
            title="Close Preview Drawer"
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Preview Content Area */}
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
            className="max-w-full max-h-full flex items-center justify-center [&>svg]:max-h-full [&>svg]:max-w-full transition-all"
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
