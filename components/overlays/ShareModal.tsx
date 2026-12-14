'use client';

import React, { useState } from 'react';
import { X, ShareNetwork, Copy, Check, Link } from '@phosphor-icons/react';
import { useGraphStore } from '@/stores/useGraphStore';
import { getShareableUrl } from '@/lib/share';
import { graphToMermaid } from '@/lib/graphToMermaid';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShareModal({ isOpen, onClose }: ShareModalProps) {
  const { nodes, edges, diagramType } = useGraphStore();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  if (!isOpen) return null;

  const shareUrl = getShareableUrl(nodes, edges, diagramType);
  const mermaidText = graphToMermaid(nodes, edges, diagramType);
  const markdownText = '```mermaid\n' + mermaidText + '\n```';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(markdownText);
    setCopiedMarkdown(true);
    setTimeout(() => setCopiedMarkdown(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)]">
              <ShareNetwork size={18} weight="bold" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text)]">
                Share Diagram
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Share state via URL or export for Markdown / GitHub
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

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Share URL */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--text)] flex items-center gap-1.5">
              <Link size={14} />
              <span>Shareable Interactive Link</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs font-mono text-[var(--text)] outline-none truncate"
              />
              <button
                onClick={handleCopyLink}
                className="px-3 py-1.5 rounded-lg bg-[var(--editor-accent-solid)] text-white font-medium text-xs hover:bg-[var(--editor-accent-hover)] transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check size={14} weight="bold" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[10px] text-[var(--text-muted)]">
              Anyone with this link can view and continue editing this exact diagram in their browser.
            </p>
          </div>

          {/* GitHub / Markdown Embed Block */}
          <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
            <label className="text-xs font-medium text-[var(--text)]">
              Markdown / GitHub Embed Code
            </label>
            <div className="relative">
              <pre className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-muted)] max-h-24 overflow-y-auto leading-relaxed">
                {markdownText}
              </pre>
              <button
                onClick={handleCopyMarkdown}
                className="absolute top-2 right-2 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-xs text-[var(--text)] transition-colors flex items-center gap-1 shadow-xs"
              >
                {copiedMarkdown ? (
                  <Check size={12} className="text-green-400" weight="bold" />
                ) : (
                  <Copy size={12} />
                )}
                <span className="text-[10px]">
                  {copiedMarkdown ? 'Copied' : 'Copy'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[var(--border)] bg-[var(--surface-subtle)] flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] hover:bg-[var(--surface)] text-xs text-[var(--text)] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
