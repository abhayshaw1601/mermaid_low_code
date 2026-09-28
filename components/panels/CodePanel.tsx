'use client';

import React, { useState, useEffect } from 'react';
import {
  Code,
  Copy,
  Check,
  X,
  Sparkle,
  ArrowClockwise,
  WarningCircle,
  CaretRight,
} from '@phosphor-icons/react';

interface CodePanelProps {
  code: string;
  onChange: (newCode: string) => void;
  isOpen: boolean;
  onToggle: () => void;
  parseError: string | null;
  width?: number;
}

export function CodePanel({
  code,
  onChange,
  isOpen,
  onToggle,
  parseError,
  width = 380,
}: CodePanelProps) {
  const [copied, setCopied] = useState(false);
  const [localCode, setLocalCode] = useState(code);

  useEffect(() => {
    setLocalCode(code);
  }, [code]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(localCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setLocalCode(val);
    onChange(val);
  };

  const handleInsertTemplate = (template: string) => {
    setLocalCode(template);
    onChange(template);
  };

  const lineCount = localCode.split('\n').length;

  return (
    <aside
      style={{ width: `${width}px` }}
      className="border-l border-[var(--border)] bg-[var(--surface)] flex flex-col shrink-0 select-none overflow-hidden h-full z-20 shadow-xl"
    >
      {/* Header */}
      <div className="p-3 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-subtle)]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)]">
            <Code size={14} weight="bold" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[var(--text)]">
              Mermaid Syntax
            </span>
            <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-secondary)] animate-pulse" />
              <span>Bidirectional Live</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleCopy}
            title="Copy Mermaid Code"
            className="flex items-center gap-1 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-xs text-[var(--text)] transition-colors"
          >
            {copied ? (
              <>
                <Check size={12} className="text-green-400" weight="bold" />
                <span className="text-[10px]">Copied</span>
              </>
            ) : (
              <>
                <Copy size={12} />
                <span className="text-[10px]">Copy</span>
              </>
            )}
          </button>

          <button
            onClick={onToggle}
            title="Collapse Code Panel"
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Parse Error Notification */}
      {parseError && (
        <div className="px-3 py-2 border-b border-red-500/30 bg-red-500/10 text-red-400 text-xs flex items-start gap-1.5 font-sans">
          <WarningCircle size={15} className="shrink-0 mt-0.5" weight="fill" />
          <div className="leading-tight">
            <span className="font-semibold">Parse Notice: </span>
            <span className="text-[11px] opacity-90">{parseError}</span>
          </div>
        </div>
      )}

      {/* Editor Body */}
      <div className="flex-1 relative flex overflow-hidden bg-[var(--bg)] font-mono text-xs">
        {/* Line Numbers */}
        <div className="w-9 py-3 text-right pr-2 select-none border-r border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-muted)] opacity-60 text-[11px] leading-5">
          {Array.from({ length: Math.max(lineCount, 12) }).map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Textarea */}
        <textarea
          value={localCode}
          onChange={handleTextChange}
          spellCheck={false}
          className="flex-1 p-3 bg-transparent text-[var(--text)] outline-none resize-none overflow-y-auto leading-5 font-mono text-xs selection:bg-[var(--accent)]/20"
        />
      </div>

      {/* Quick Templates Drawer */}
      <div className="p-2.5 border-t border-[var(--border)] bg-[var(--surface-subtle)] space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          <span>Starters</span>
          <span className="font-mono text-[9px]">Click to replace</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() =>
              handleInsertTemplate(
                `flowchart TD\n  Start(["User Sign In"])\n  Auth{"Valid Token?"}\n  Success["Dashboard Access"]\n  Prompt["Show Login Modal"]\n\n  Start --> Auth\n  Auth -->|"Yes"| Success\n  Auth -->|"No"| Prompt\n  Prompt --> Start`
              )
            }
            className="p-1.5 text-left rounded border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] text-[11px] text-[var(--text)] transition-colors truncate"
          >
            Authentication Flow
          </button>

          <button
            onClick={() =>
              handleInsertTemplate(
                `flowchart TD\n  Client["Browser Client"]\n  Gateway["API Gateway"]\n  ServiceA["Auth Service"]\n  ServiceB["Billing Service"]\n  DB[("PostgreSQL DB")]\n\n  Client --> Gateway\n  Gateway --> ServiceA\n  Gateway --> ServiceB\n  ServiceA --> DB\n  ServiceB --> DB`
              )
            }
            className="p-1.5 text-left rounded border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] text-[11px] text-[var(--text)] transition-colors truncate"
          >
            Microservices Map
          </button>
        </div>
      </div>
    </aside>
  );
}
