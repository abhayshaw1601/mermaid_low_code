'use client';

import React from 'react';
import { X, Keyboard } from '@phosphor-icons/react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShortcutsModal({ isOpen, onClose }: ShortcutsModalProps) {
  if (!isOpen) return null;

  const shortcuts = [
    { key: '/', desc: 'Toggle Shape Palette popover' },
    { key: 'Ctrl + J / ⌘J', desc: 'Open Templates Gallery' },
    { key: 'V', desc: 'Select & Move tool' },
    { key: 'R / O / D / T', desc: 'Add Rectangle, Rounded, Diamond, or Context Node' },
    { key: 'A', desc: 'Toggle Connect Nodes mode' },
    { key: 'I', desc: 'Toggle Canvas Elements inspector' },
    { key: 'F', desc: 'Fit diagram to view' },
    { key: 'C', desc: 'Toggle Mermaid Code panel' },
    { key: 'L', desc: 'Auto-layout nodes hierarchy (Dagre)' },
    { key: 'G', desc: 'Toggle 16px grid snap' },
    { key: 'Ctrl + Z / ⌘Z', desc: 'Undo last canvas action' },
    { key: 'Ctrl + Shift + Z / ⌘⇧Z', desc: 'Redo previously undone action' },
    { key: 'Ctrl + D / ⌘D', desc: 'Duplicate selected node' },
    { key: 'Delete / Backspace', desc: 'Delete currently selected node or edge' },
    { key: 'Double Click Label', desc: 'Edit text on node or edge' },
    { key: 'Esc', desc: 'Close popovers / exit Connect mode' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)]">
              <Keyboard size={18} weight="bold" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text)]">
                Keyboard Shortcuts
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Speed up your low-code diagramming workflow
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

        {/* Shortcuts List */}
        <div className="p-4 space-y-2 max-h-[60vh] overflow-y-auto">
          {shortcuts.map((s, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-xs"
            >
              <span className="text-[var(--text)] font-medium">{s.desc}</span>
              <kbd className="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--accent)] font-mono text-[11px] shadow-xs">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[var(--border)] bg-[var(--surface-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Press <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] font-mono">?</kbd> anywhere to open</span>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-[var(--accent)] text-[var(--bg)] font-medium text-xs hover:opacity-90 transition-opacity"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
