'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowUUpLeft,
  ArrowUUpRight,
  Palette,
  FlowArrow,
  GridFour,
  Trash,
  Check,
  CaretDown,
  Sparkle,
} from '@phosphor-icons/react';
import { useGraphStore } from '@/stores/useGraphStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { THEMES } from '@/lib/themes';
import type { DiagramType, ThemeName } from '@/types/graph';

interface TopbarProps {
  snapToGrid: boolean;
  onToggleSnapToGrid: () => void;
  onFitView?: () => void;
}

export function Topbar({ snapToGrid, onToggleSnapToGrid, onFitView }: TopbarProps) {
  const { diagramType, setDiagramType, resetGraph } = useGraphStore();
  const { theme, setTheme } = useThemeStore();
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [diagramDropdownOpen, setDiagramDropdownOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement>(null);
  const diagramMenuRef = useRef<HTMLDivElement>(null);

  // Undo / Redo from temporal store
  const temporalStore = (useGraphStore as unknown as { temporal?: { getState: () => { undo: () => void; redo: () => void; pastStates: unknown[]; futureStates: unknown[] } } }).temporal;
  const canUndo = temporalStore ? temporalStore.getState().pastStates.length > 0 : false;
  const canRedo = temporalStore ? temporalStore.getState().futureStates.length > 0 : false;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeDropdownOpen(false);
      }
      if (diagramMenuRef.current && !diagramMenuRef.current.contains(e.target as Node)) {
        setDiagramDropdownOpen(false);
      }
    }
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const diagramLabels: Record<DiagramType, string> = {
    flowchart: 'Flowchart (TD/LR)',
    sequence: 'Sequence Diagram',
    er: 'Entity Relationship',
    classDiagram: 'Class Diagram',
  };

  return (
    <header className="h-14 border-b border-[var(--border)] bg-[var(--surface)] px-4 flex items-center justify-between select-none z-30 relative shrink-0">
      {/* Brand & Diagram Mode */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)] shadow-sm">
            <FlowArrow size={20} weight="bold" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm tracking-tight text-[var(--text)]">
                Mermaid Studio
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--accent)]">
                v1.0
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] -mt-0.5">
              Low-Code Visual Canvas
            </p>
          </div>
        </div>

        <div className="h-5 w-px bg-[var(--border)] mx-1" />

        {/* Diagram Type Selector */}
        <div className="relative" ref={diagramMenuRef}>
          <button
            onClick={() => setDiagramDropdownOpen(!diagramDropdownOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md bg-[var(--surface-subtle)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text)] transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
            <span className="font-medium">{diagramLabels[diagramType]}</span>
            <CaretDown size={12} className="text-[var(--text-muted)]" />
          </button>

          {diagramDropdownOpen && (
            <div className="absolute top-full left-0 mt-1.5 w-48 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-xl z-50 flex flex-col gap-0.5">
              {(['flowchart', 'sequence', 'er', 'classDiagram'] as DiagramType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setDiagramType(type);
                    setDiagramDropdownOpen(false);
                  }}
                  className={`flex items-center justify-between px-2.5 py-1.5 text-xs rounded-md text-left transition-colors ${
                    diagramType === type
                      ? 'bg-[var(--surface-subtle)] text-[var(--accent)] font-medium'
                      : 'text-[var(--text)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <span>{diagramLabels[type]}</span>
                  {diagramType === type && <Check size={14} weight="bold" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Middle: Canvas Actions */}
      <div className="flex items-center gap-1 bg-[var(--surface-subtle)] p-1 rounded-lg border border-[var(--border)]">
        <button
          onClick={() => temporalStore?.getState().undo()}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className={`p-1.5 rounded text-xs flex items-center gap-1 transition-colors ${
            canUndo
              ? 'text-[var(--text)] hover:bg-[var(--border)] cursor-pointer'
              : 'text-[var(--text-muted)] opacity-50 cursor-not-allowed'
          }`}
        >
          <ArrowUUpLeft size={16} />
        </button>

        <button
          onClick={() => temporalStore?.getState().redo()}
          disabled={!canRedo}
          title="Redo (Ctrl+Shift+Z)"
          className={`p-1.5 rounded text-xs flex items-center gap-1 transition-colors ${
            canRedo
              ? 'text-[var(--text)] hover:bg-[var(--border)] cursor-pointer'
              : 'text-[var(--text-muted)] opacity-50 cursor-not-allowed'
          }`}
        >
          <ArrowUUpRight size={16} />
        </button>

        <div className="h-4 w-px bg-[var(--border)] mx-0.5" />

        <button
          onClick={onToggleSnapToGrid}
          title="Toggle Grid Snap"
          className={`px-2 py-1 rounded text-xs flex items-center gap-1 transition-colors ${
            snapToGrid
              ? 'bg-[var(--border)] text-[var(--accent)] font-medium'
              : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--border)]'
          }`}
        >
          <GridFour size={15} />
          <span className="hidden sm:inline">Snap</span>
        </button>

        <button
          onClick={() => {
            if (confirm('Clear all nodes and start with a blank canvas?')) {
              resetGraph();
            }
          }}
          title="Clear Canvas"
          className="p-1.5 rounded text-xs text-[var(--text-muted)] hover:text-red-400 hover:bg-[var(--border)] transition-colors"
        >
          <Trash size={16} />
        </button>
      </div>

      {/* Right Controls: Theme Selector */}
      <div className="flex items-center gap-2.5">
        <div className="relative" ref={themeMenuRef}>
          <button
            onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:bg-[var(--border)] text-xs font-medium text-[var(--text)] transition-colors"
          >
            <Palette size={15} className="text-[var(--accent)]" />
            <span className="capitalize">{theme.replace('-', ' ')}</span>
            <span
              className="w-2.5 h-2.5 rounded-full border border-white/20"
              style={{
                backgroundColor:
                  theme === 'custom' ? 'var(--accent)' : THEMES[theme as keyof typeof THEMES]?.accent || 'var(--accent)',
              }}
            />
            <CaretDown size={12} className="text-[var(--text-muted)]" />
          </button>

          {themeDropdownOpen && (
            <div className="absolute top-full right-0 mt-1.5 w-56 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl z-50 flex flex-col gap-1">
              <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                Color Themes (7 Presets)
              </div>
              {Object.values(THEMES).map((t) => (
                <button
                  key={t.name}
                  onClick={() => {
                    setTheme(t.name as ThemeName);
                    setThemeDropdownOpen(false);
                  }}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs text-left transition-colors ${
                    theme === t.name
                      ? 'bg-[var(--surface-subtle)] text-[var(--accent)] font-medium border border-[var(--border)]'
                      : 'text-[var(--text)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-3.5 h-3.5 rounded-full border border-black/20 flex items-center justify-center shrink-0"
                      style={{ backgroundColor: t.accent }}
                    />
                    <span>{t.label}</span>
                  </div>
                  {theme === t.name && <Check size={14} weight="bold" />}
                </button>
              ))}

              <div className="h-px bg-[var(--border)] my-1" />

              <button
                onClick={() => {
                  setTheme('custom');
                  setThemeDropdownOpen(false);
                }}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs text-left transition-colors ${
                  theme === 'custom'
                    ? 'bg-[var(--surface-subtle)] text-[var(--accent)] font-medium border border-[var(--border)]'
                    : 'text-[var(--text)] hover:bg-[var(--surface-subtle)]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Sparkle size={14} className="text-[var(--accent)]" />
                  <span>Custom Theme</span>
                </div>
                {theme === 'custom' && <Check size={14} weight="bold" />}
              </button>
            </div>
          )}
        </div>

        <div className="hidden md:flex items-center gap-1.5 text-[11px] font-mono text-[var(--accent)] px-2 py-1 rounded bg-[var(--surface-subtle)] border border-[var(--border)]">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-secondary)] animate-pulse" />
          <span>Interactive</span>
        </div>
      </div>
    </header>
  );
}
