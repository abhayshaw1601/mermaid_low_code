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
  DotsSixVertical,
  User,
  Note,
  Database,
  Code,
  CaretLeft,
  CaretRight,
} from '@phosphor-icons/react';
import { useGraphStore } from '@/stores/useGraphStore';
import { NODE_TYPES, type NodeTypeDef } from '@/lib/nodeTypes';
import type { NodeShape } from '@/types/graph';

interface SidebarProps {
  onAddShape: (shape: NodeShape, label: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  width?: number;
}

export function Sidebar({
  onAddShape,
  isCollapsed = false,
  onToggleCollapse,
  width = 260,
}: SidebarProps) {
  const {
    nodes,
    edges,
    diagramType,
    selectedNodeId,
    removeNode,
    setSelectedNodeId,
  } = useGraphStore();

  const getShapeIcon = (shape: NodeShape) => {
    switch (shape) {
      case 'rect':
        return <Square size={16} weight="bold" />;
      case 'diamond':
        return <Diamond size={16} weight="bold" />;
      case 'round':
        return <Circle size={16} weight="bold" />;
      case 'stadium':
        return <div className="w-4 h-2.5 rounded-full border-2 border-current" />;
      case 'actor':
        return <User size={16} weight="bold" />;
      case 'note':
        return <Note size={16} weight="bold" />;
      case 'entity':
        return <Database size={16} weight="bold" />;
      case 'class':
        return <Code size={16} weight="bold" />;
      default:
        return <Square size={16} weight="bold" />;
    }
  };

  const onDragStart = (
    event: React.DragEvent,
    item: NodeTypeDef
  ) => {
    event.dataTransfer.setData(
      'application/reactflow',
      JSON.stringify({
        shape: item.shape,
        label: item.defaultLabel,
        diagramType: item.diagramType,
      })
    );
    event.dataTransfer.effectAllowed = 'move';
  };

  const activeShapes = NODE_TYPES.filter((item) => item.diagramType === diagramType);
  const otherShapes = NODE_TYPES.filter((item) => item.diagramType !== diagramType);

  // If collapsed to icon rail (on tablet or manual collapse)
  if (isCollapsed) {
    return (
      <aside className="w-14 border-r border-[var(--border)] bg-[var(--surface)] flex flex-col items-center py-3 shrink-0 select-none overflow-y-auto z-10 transition-all">
        <button
          onClick={onToggleCollapse}
          title="Expand Palette Sidebar"
          className="w-9 h-9 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] bg-[var(--surface-subtle)] text-[var(--accent)] flex items-center justify-center mb-4 transition-colors cursor-pointer"
        >
          <CaretRight size={16} weight="bold" />
        </button>

        <div className="flex flex-col gap-2 w-full px-2">
          {activeShapes.map((item) => (
            <div
              key={item.shape}
              draggable
              onDragStart={(e) => onDragStart(e, item)}
              onClick={() => onAddShape(item.shape, item.defaultLabel)}
              title={`${item.label} (Drag or click to add)`}
              className="w-10 h-10 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center justify-center text-[var(--text-muted)] cursor-grab active:cursor-grabbing transition-all group"
            >
              {getShapeIcon(item.shape)}
            </div>
          ))}
        </div>
      </aside>
    );
  }

  return (
    <aside
      style={{ width: `${width}px` }}
      className="border-r border-[var(--border)] bg-[var(--surface)] flex flex-col shrink-0 select-none overflow-hidden h-full z-10"
    >
      {/* Header */}
      <div className="p-3.5 border-b border-[var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shapes size={17} className="text-[var(--accent)]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
            Node Palette
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--accent)] border border-[var(--border)]">
            {nodes.length} nodes
          </span>
          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              title="Collapse to icons"
              className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] transition-colors"
            >
              <CaretLeft size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Active Diagram Type Draggable Shapes */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)] mb-2 uppercase tracking-wider">
            <span>Drag to Canvas ({diagramType})</span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {activeShapes.map((item) => (
              <div
                key={item.shape}
                draggable
                onDragStart={(e) => onDragStart(e, item)}
                className="group flex items-center gap-2 p-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] hover:bg-[var(--surface)] transition-all cursor-grab active:cursor-grabbing shadow-sm"
              >
                <div className="text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors">
                  <DotsSixVertical size={16} />
                </div>

                <div className="w-7 h-7 rounded bg-[var(--surface)] border border-[var(--border)] group-hover:border-[var(--accent)] group-hover:text-[var(--accent)] flex items-center justify-center text-[var(--text-muted)] shrink-0 transition-colors">
                  {getShapeIcon(item.shape)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-[var(--text)] group-hover:text-[var(--accent)] truncate transition-colors">
                    {item.label}
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] truncate font-mono">
                    {item.mermaidToken.replace('label', item.defaultLabel)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onAddShape(item.shape, item.defaultLabel)}
                  title="Click to add to canvas"
                  className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--surface-subtle)] transition-colors"
                >
                  <Plus size={14} weight="bold" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Other Diagram Shapes */}
        {otherShapes.length > 0 && (
          <div>
            <div className="text-[11px] font-medium text-[var(--text-muted)] mb-2 uppercase tracking-wider">
              Other Shape Types
            </div>
            <div className="grid grid-cols-1 gap-2">
              {otherShapes.map((item) => (
                <div
                  key={item.shape}
                  draggable
                  onDragStart={(e) => onDragStart(e, item)}
                  className="group flex items-center gap-2 p-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] hover:bg-[var(--surface)] transition-all cursor-grab active:cursor-grabbing"
                >
                  <div className="text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors">
                    <DotsSixVertical size={16} />
                  </div>

                  <div className="w-7 h-7 rounded bg-[var(--surface)] border border-[var(--border)] group-hover:border-[var(--accent)] group-hover:text-[var(--accent)] flex items-center justify-center text-[var(--text-muted)] shrink-0 transition-colors">
                    {getShapeIcon(item.shape)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-[var(--text)] group-hover:text-[var(--accent)] truncate transition-colors">
                      {item.label}
                    </div>
                    <span className="text-[9px] px-1 py-0.2 rounded bg-[var(--surface)] text-[var(--text-muted)] border border-[var(--border)] font-mono">
                      {item.diagramType}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddShape(item.shape, item.defaultLabel)}
                    title="Click to add"
                    className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--surface-subtle)] transition-colors"
                  >
                    <Plus size={14} weight="bold" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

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
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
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

        {/* Tips Banner */}
        <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] space-y-1 text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-1.5 text-[var(--text)] font-medium text-[11px]">
            <Info size={14} className="text-[var(--accent)]" />
            <span>Workflow Tips</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            - Drag any shape directly onto the canvas.
            <br />
            - Double-click a node to edit label.
            <br />
            - Press <kbd className="px-1 py-0.2 rounded border bg-[var(--surface)] font-mono">?</kbd> for keyboard shortcuts.
          </p>
        </div>
      </div>
    </aside>
  );
}
