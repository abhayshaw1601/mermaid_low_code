'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowUUpLeft,
  ArrowUUpRight,
  FlowArrow,
  GridFour,
  Trash,
  Check,
  CaretDown,
  Code,
  Eye,
  MagicWand,
  ShareNetwork,
  DownloadSimple,
  Question,
  SquaresFour,
} from '@phosphor-icons/react';
import { useGraphStore } from '@/stores/useGraphStore';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { applyDagreLayout } from '@/lib/dagre';
import type { DiagramType } from '@/types/graph';

interface TopbarProps {
  snapToGrid: boolean;
  onToggleSnapToGrid: () => void;
  onOpenCustomModal: () => void;
  onOpenShareModal: () => void;
  onOpenExportModal: () => void;
  onOpenShortcutsModal: () => void;
  onOpenTemplatesModal?: () => void;
  isCodeOpen: boolean;
  onToggleCode: () => void;
  isPreviewOpen: boolean;
  onTogglePreview: () => void;
}

export function Topbar({
  snapToGrid,
  onToggleSnapToGrid,
  onOpenCustomModal,
  onOpenShareModal,
  onOpenExportModal,
  onOpenShortcutsModal,
  onOpenTemplatesModal,
  isCodeOpen,
  onToggleCode,
  isPreviewOpen,
  onTogglePreview,
}: TopbarProps) {
  const { diagramType, setDiagramType, resetGraph, nodes, edges, setNodes } = useGraphStore();
  const [diagramDropdownOpen, setDiagramDropdownOpen] = useState(false);
  const diagramMenuRef = useRef<HTMLDivElement>(null);

  // Undo / Redo from temporal store
  const temporalStore = (useGraphStore as unknown as { temporal?: { getState: () => { undo: () => void; redo: () => void; pastStates: unknown[]; futureStates: unknown[] } } }).temporal;
  const canUndo = temporalStore ? temporalStore.getState().pastStates.length > 0 : false;
  const canRedo = temporalStore ? temporalStore.getState().futureStates.length > 0 : false;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (diagramMenuRef.current && !diagramMenuRef.current.contains(e.target as Node)) {
        setDiagramDropdownOpen(false);
      }
    }
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAutoLayout = () => {
    const arranged = applyDagreLayout(nodes, edges, 'TB');
    setNodes(arranged);
  };

  const diagramLabels: Record<DiagramType, string> = {
    flowchart: 'Flowchart',
    sequence: 'Sequence',
    er: 'ER Diagram',
    classDiagram: 'Class',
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
            <div className="absolute top-full left-0 mt-1.5 w-44 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-xl z-50 flex flex-col gap-0.5">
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

      {/* Middle: Canvas Actions & Auto-Layout */}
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

        {/* Auto-Layout button */}
        <button
          onClick={handleAutoLayout}
          title="Auto-Layout Graph (Dagre TB)"
          className="px-2 py-1 rounded text-xs flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--border)] transition-colors"
        >
          <MagicWand size={15} />
          <span className="hidden sm:inline">Layout</span>
        </button>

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

      {/* Right Controls: Templates, Share, Export, Code/Preview Toggles, Theme Switcher, Help */}
      <div className="flex items-center gap-2">
        {/* Templates Gallery Button */}
        {onOpenTemplatesModal && (
          <button
            onClick={onOpenTemplatesModal}
            title="Browse 10 Architecture & Flowchart Templates"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] transition-colors cursor-pointer"
          >
            <SquaresFour size={14} className="text-[var(--accent)]" weight="bold" />
            <span className="hidden sm:inline">Templates</span>
          </button>
        )}

        {/* Export Button */}
        <button
          onClick={onOpenExportModal}
          title="Export SVG, PNG, Source"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] transition-colors cursor-pointer"
        >
          <DownloadSimple size={14} />
          <span className="hidden lg:inline">Export</span>
        </button>

        {/* Share Button */}
        <button
          onClick={onOpenShareModal}
          title="Share Interactive Link"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] transition-colors cursor-pointer"
        >
          <ShareNetwork size={14} />
          <span className="hidden lg:inline">Share</span>
        </button>

        <div className="h-5 w-px bg-[var(--border)] mx-0.5" />

        {/* Toggle Live Preview Drawer Button */}
        <button
          onClick={onTogglePreview}
          title="Toggle Mermaid SVG Preview Panel"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
            isPreviewOpen
              ? 'bg-[var(--surface-subtle)] border-[var(--accent)] text-[var(--accent)] shadow-xs'
              : 'bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          <Eye size={15} weight={isPreviewOpen ? 'bold' : 'regular'} />
          <span className="hidden md:inline">Preview</span>
        </button>

        {/* Toggle Live Code Panel Button */}
        <button
          onClick={onToggleCode}
          title="Toggle Mermaid Code Panel"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
            isCodeOpen
              ? 'bg-[var(--surface-subtle)] border-[var(--accent)] text-[var(--accent)] shadow-xs'
              : 'bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          <Code size={15} weight={isCodeOpen ? 'bold' : 'regular'} />
          <span className="hidden md:inline">Code</span>
        </button>

        <div className="h-5 w-px bg-[var(--border)] mx-0.5" />

        <ThemeSwitcher onOpenCustomModal={onOpenCustomModal} />

        {/* Keyboard Shortcuts Help */}
        <button
          onClick={onOpenShortcutsModal}
          title="Keyboard Shortcuts (?)"
          className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--text-muted)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
        >
          <Question size={15} />
        </button>
      </div>
    </header>
  );
}
