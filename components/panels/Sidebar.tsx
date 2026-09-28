'use client';

import React from 'react';
import {
  Square,
  Diamond,
  Circle,
  Shapes,
  Plus,
  Trash,
  Info,
} from '@phosphor-icons/react';
import { useGraphStore } from '@/stores/useGraphStore';
import type { NodeShape } from '@/types/graph';

interface SidebarProps {
  onAddShape: (shape: NodeShape, label: string) => void;
}

export function Sidebar({ onAddShape }: SidebarProps) {
  const { nodes, edges, selectedNodeId, removeNode, setSelectedNodeId } = useGraphStore();

  const shapePresets: { shape: NodeShape; label: string; icon: React.ReactNode; desc: string }[] = [
    {
      shape: 'rect',
      label: 'Process Step',
      desc: 'Standard action / operation block [label]',
      icon: <Square size={16} weight="bold" />,
    },
    {
      shape: 'diamond',
      label: 'Decision',
      desc: 'Branching logic condition {label}',
      icon: <Diamond size={16} weight="bold" />,
    },
    {
      shape: 'round',
      label: 'Subroutine',
      desc: 'Rounded process element (label)',
      icon: <Circle size={16} weight="bold" />,
    },
    {
      shape: 'stadium',
      label: 'Start / End',
      desc: 'Pill-shaped terminal point ([label])',
      icon: <div className="w-4 h-2.5 rounded-full border-2 border-current" />,
    },
  ];

  return (
    <aside className="w-64 border-r border-[var(--border)] bg-[var(--surface)] flex flex-col shrink-0 select-none overflow-hidden h-full z-10">
      {/* Header */}
      <div className="p-3.5 border-b border-[var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shapes size={17} className="text-[var(--accent)]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
            Node Palette
          </span>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--accent)] border border-[var(--border)]">
          {nodes.length} nodes
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Quick Add Shapes Section */}
        <div>
          <div className="text-[11px] font-medium text-[var(--text-muted)] mb-2 uppercase tracking-wider">
            Quick Add Shapes
          </div>
          <div className="grid grid-cols-1 gap-2">
            {shapePresets.map((preset) => (
              <button
                key={preset.shape}
                onClick={() => onAddShape(preset.shape, preset.label)}
                className="group flex items-start gap-2.5 p-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] hover:bg-[var(--surface)] text-left transition-all cursor-pointer"
              >
                <div className="w-7 h-7 rounded bg-[var(--surface)] border border-[var(--border)] group-hover:border-[var(--accent)] group-hover:text-[var(--accent)] flex items-center justify-center text-[var(--text-muted)] shrink-0 transition-colors">
                  {preset.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                      {preset.label}
                    </span>
                    <Plus size={13} className="text-[var(--text-muted)] group-hover:text-[var(--accent)]" />
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] truncate">
                    {preset.desc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Current Graph Nodes list */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)] mb-2 uppercase tracking-wider">
            <span>Canvas Elements</span>
            <span className="font-mono text-[10px]">{edges.length} edges</span>
          </div>

          {nodes.length === 0 ? (
            <div className="p-3 rounded-lg border border-dashed border-[var(--border)] text-center text-xs text-[var(--text-muted)]">
              No nodes on canvas
            </div>
          ) : (
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {nodes.map((node) => {
                const isSelected = selectedNodeId === node.id;
                return (
                  <div
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-md border text-xs cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--surface-subtle)] text-[var(--accent)] font-medium'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--text-muted)]'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                      <span className="truncate">{node.data?.label || node.id}</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeNode(node.id);
                      }}
                      title="Delete Node"
                      className="text-[var(--text-muted)] hover:text-red-400 p-0.5 rounded transition-colors ml-1"
                    >
                      <Trash size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Phase 1 Status Banner */}
        <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] space-y-1 text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-1.5 text-[var(--text)] font-medium text-[11px]">
            <Info size={14} className="text-[var(--accent)]" />
            <span>Phase 1 Canvas Ready</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            Drag nodes to reposition, click handles to connect edges, and use the topbar to switch between 7 custom themes.
          </p>
        </div>
      </div>
    </aside>
  );
}
