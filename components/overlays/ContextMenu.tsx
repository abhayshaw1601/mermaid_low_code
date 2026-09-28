'use client';

import React, { useEffect, useRef } from 'react';
import {
  Copy,
  Trash,
  PencilSimple,
  Palette,
  MagicWand,
  Plus,
  ArrowsIn,
  SquaresFour,
} from '@phosphor-icons/react';
import { useGraphStore } from '@/stores/useGraphStore';
import { applyDagreLayout } from '@/lib/dagre';

export interface ContextMenuState {
  isOpen: boolean;
  x: number;
  y: number;
  type: 'node' | 'pane';
  nodeId?: string;
}

interface ContextMenuProps {
  menu: ContextMenuState;
  onClose: () => void;
  onFitView: () => void;
  onOpenTemplates: () => void;
}

const PRESET_COLORS = [
  { name: 'Default', value: '' },
  { name: 'Cyan', value: 'rgba(34, 211, 238, 0.15)' },
  { name: 'Emerald', value: 'rgba(52, 211, 153, 0.15)' },
  { name: 'Amber', value: 'rgba(251, 191, 36, 0.15)' },
  { name: 'Rose', value: 'rgba(244, 63, 94, 0.15)' },
  { name: 'Purple', value: 'rgba(168, 85, 247, 0.15)' },
  { name: 'Blue', value: 'rgba(59, 130, 246, 0.15)' },
];

export function ContextMenu({ menu, onClose, onFitView, onOpenTemplates }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const {
    nodes,
    edges,
    setNodes,
    removeNode,
    addNode,
    updateNodeData,
  } = useGraphStore();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', onClose);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', onClose);
    };
  }, [onClose]);

  if (!menu.isOpen) return null;

  const targetNode = menu.nodeId ? nodes.find((n) => n.id === menu.nodeId) : null;

  const handleDuplicate = () => {
    if (!targetNode) return;
    const newId = `node_${Date.now().toString(36)}`;
    addNode({
      ...targetNode,
      id: newId,
      position: {
        x: targetNode.position.x + 40,
        y: targetNode.position.y + 40,
      },
      data: {
        ...targetNode.data,
        label: `${targetNode.data.label} (Copy)`,
      },
    });
    onClose();
  };

  const handleDeleteNode = () => {
    if (menu.nodeId) {
      removeNode(menu.nodeId);
    }
    onClose();
  };

  const handleRename = () => {
    if (menu.nodeId) {
      updateNodeData(menu.nodeId, { isEditing: true });
    }
    onClose();
  };

  const handleSetColor = (color: string) => {
    if (menu.nodeId) {
      updateNodeData(menu.nodeId, { color });
    }
    onClose();
  };

  const handleAutoLayout = () => {
    const arranged = applyDagreLayout(nodes, edges, 'TB');
    setNodes(arranged);
    onClose();
  };

  const handleAddQuickStep = () => {
    const id = `node_${Date.now().toString(36)}`;
    addNode({
      id,
      type: 'rect',
      position: {
        x: menu.x,
        y: menu.y,
      },
      data: {
        label: `Step ${nodes.length + 1}`,
        shape: 'rect',
        diagramType: 'flowchart',
      },
    });
    onClose();
  };

  // Keep menu within screen boundaries
  const adjustedX = Math.min(menu.x, typeof window !== 'undefined' ? window.innerWidth - 220 : menu.x);
  const adjustedY = Math.min(menu.y, typeof window !== 'undefined' ? window.innerHeight - 260 : menu.y);

  return (
    <div
      ref={menuRef}
      style={{ left: `${adjustedX}px`, top: `${adjustedY}px` }}
      className="fixed z-50 w-52 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-100 text-xs select-none"
    >
      {menu.type === 'node' && targetNode ? (
        <div className="flex flex-col gap-0.5">
          <div className="px-2 py-1 text-[10px] font-mono text-[var(--text-muted)] border-b border-[var(--border)] mb-1 truncate">
            Node: {targetNode.data.label}
          </div>

          <button
            onClick={handleRename}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[var(--text)] hover:bg-[var(--surface-subtle)] hover:text-[var(--accent)] transition-colors cursor-pointer text-left"
          >
            <PencilSimple size={14} />
            <span>Rename / Edit Label</span>
          </button>

          <button
            onClick={handleDuplicate}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[var(--text)] hover:bg-[var(--surface-subtle)] hover:text-[var(--accent)] transition-colors cursor-pointer text-left"
          >
            <Copy size={14} />
            <span>Duplicate Node</span>
          </button>

          {/* Color Tinting Swatches */}
          <div className="px-2.5 py-1.5 flex flex-col gap-1.5 border-t border-b border-[var(--border)] my-1">
            <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
              <Palette size={12} />
              <span>Color Tint</span>
            </div>
            <div className="flex items-center gap-1.5">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c.name}
                  onClick={() => handleSetColor(c.value)}
                  title={c.name}
                  style={{ backgroundColor: c.value || 'var(--surface-subtle)' }}
                  className={`w-4 h-4 rounded-full border border-[var(--border)] hover:scale-110 transition-transform cursor-pointer ${
                    targetNode.data.color === c.value ? 'ring-2 ring-[var(--accent)]' : ''
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            onClick={handleDeleteNode}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors cursor-pointer text-left"
          >
            <Trash size={14} />
            <span>Delete Node</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-0.5">
          <div className="px-2 py-1 text-[10px] font-mono text-[var(--text-muted)] border-b border-[var(--border)] mb-1">
            Canvas Options
          </div>

          <button
            onClick={handleAddQuickStep}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[var(--text)] hover:bg-[var(--surface-subtle)] hover:text-[var(--accent)] transition-colors cursor-pointer text-left"
          >
            <Plus size={14} />
            <span>Add Node Here</span>
          </button>

          <button
            onClick={handleAutoLayout}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[var(--text)] hover:bg-[var(--surface-subtle)] hover:text-[var(--accent)] transition-colors cursor-pointer text-left"
          >
            <MagicWand size={14} />
            <span>Auto-Layout Graph</span>
          </button>

          <button
            onClick={() => {
              onFitView();
              onClose();
            }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[var(--text)] hover:bg-[var(--surface-subtle)] hover:text-[var(--accent)] transition-colors cursor-pointer text-left"
          >
            <ArrowsIn size={14} />
            <span>Fit Diagram to View</span>
          </button>

          <button
            onClick={() => {
              onOpenTemplates();
              onClose();
            }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[var(--text)] hover:bg-[var(--surface-subtle)] hover:text-[var(--accent)] transition-colors cursor-pointer text-left border-t border-[var(--border)] mt-1 pt-1.5"
          >
            <SquaresFour size={14} />
            <span>Explore Templates...</span>
          </button>
        </div>
      )}
    </div>
  );
}
