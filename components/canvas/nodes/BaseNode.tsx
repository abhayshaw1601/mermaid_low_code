'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { useGraphStore } from '@/stores/useGraphStore';
import { PencilSimple, Trash, Copy, Palette, Cube, X } from '@phosphor-icons/react';
import { NODE_ICONS } from '@/lib/nodeIcons';
import { NodeIcon } from './NodeIcon';
import type { NodeData, CustomNode } from '@/types/graph';

interface BaseNodeProps extends NodeProps {
  data: NodeData;
  className?: string;
  children?: React.ReactNode;
}

const COLOR_SWATCHES = [
  { name: 'Default', value: '' },
  { name: 'Crimson', value: '#4c0519' },
  { name: 'Rose', value: '#881337' },
  { name: 'Emerald', value: '#064e3b' },
  { name: 'Amber', value: '#451a03' },
  { name: 'Charcoal', value: '#18181b' },
  { name: 'Zinc', value: '#27272a' },
];

export function BaseNode({
  id,
  data,
  selected,
  className = '',
  children,
}: BaseNodeProps) {
  const { updateNodeData, removeNode, addNode, nodes } = useGraphStore();
  const [isEditing, setIsEditing] = useState(false);
  const [colorMenuOpen, setColorMenuOpen] = useState(false);
  const [iconMenuOpen, setIconMenuOpen] = useState(false);
  const [labelValue, setLabelValue] = useState(data.label || '');
  const inputRef = useRef<HTMLInputElement>(null);
  const colorMenuRef = useRef<HTMLDivElement>(null);
  const iconMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLabelValue(data.label || '');
  }, [data.label]);

  useEffect(() => {
    if (data.isEditing) {
      setIsEditing(true);
      updateNodeData(id, { isEditing: false });
    }
  }, [data.isEditing, id, updateNodeData]);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (colorMenuRef.current && !colorMenuRef.current.contains(e.target as Node)) {
        setColorMenuOpen(false);
      }
      if (iconMenuRef.current && !iconMenuRef.current.contains(e.target as Node)) {
        setIconMenuOpen(false);
      }
    }
    if (colorMenuOpen || iconMenuOpen) {
      window.addEventListener('mousedown', handleClickOutside);
      return () => window.removeEventListener('mousedown', handleClickOutside);
    }
  }, [colorMenuOpen, iconMenuOpen]);

  const handleSave = () => {
    setIsEditing(false);
    if (labelValue.trim()) {
      updateNodeData(id, { label: labelValue.trim() });
    } else {
      setLabelValue(data.label || '');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setLabelValue(data.label || '');
    }
    e.stopPropagation();
  };

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentNode = nodes.find((n) => n.id === id);
    if (!currentNode) return;
    const newId = `node_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const duplicated: CustomNode = {
      ...currentNode,
      id: newId,
      position: {
        x: currentNode.position.x + 30,
        y: currentNode.position.y + 30,
      },
      data: {
        ...currentNode.data,
        label: `${currentNode.data.label} (Copy)`,
      },
    };
    addNode(duplicated);
  };

  const isTransparentShape = className.includes('!bg-transparent');

  return (
    <div
      onDoubleClick={(e) => {
        e.stopPropagation();
        setIsEditing(true);
      }}
      className={`group relative min-w-[100px] transition-all duration-150 ${
        selected && !isTransparentShape
          ? '!border-[var(--editor-accent)] ring-2 ring-[var(--editor-accent)]/35 shadow-lg'
          : ''
      } ${className}`}
      style={{
        backgroundColor: data.color || 'var(--surface)',
      }}
    >
      {/* 4 Connection Handles (Top, Right, Bottom, Left) */}
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        className="!w-2.5 !h-2.5 !border-2 !border-[var(--bg)] !bg-[var(--edge)] group-hover:!bg-[var(--editor-accent)] hover:!scale-125 !transition-all"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!w-2.5 !h-2.5 !border-2 !border-[var(--bg)] !bg-[var(--edge)] group-hover:!bg-[var(--editor-accent)] hover:!scale-125 !transition-all"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        className="!w-2.5 !h-2.5 !border-2 !border-[var(--bg)] !bg-[var(--edge)] group-hover:!bg-[var(--editor-accent)] hover:!scale-125 !transition-all"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!w-2.5 !h-2.5 !border-2 !border-[var(--bg)] !bg-[var(--edge)] group-hover:!bg-[var(--editor-accent)] hover:!scale-125 !transition-all"
      />

      {/* Floating Toolbar on Hover / Selection */}
      <div
        className={`absolute -top-8 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[var(--surface)] border border-[var(--border)] rounded-md px-1.5 py-0.5 shadow-lg z-50 transition-opacity ${
          selected || colorMenuOpen || iconMenuOpen
            ? 'opacity-100'
            : 'opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto'
        }`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsEditing(true);
          }}
          title="Edit Label (Double click)"
          className="p-1 hover:text-[var(--accent)] text-[var(--text-muted)] rounded transition-colors"
        >
          <PencilSimple size={12} />
        </button>

        <div className="relative" ref={iconMenuRef}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setColorMenuOpen(false);
              setIconMenuOpen(!iconMenuOpen);
            }}
            title="Set Node Icon"
            className="p-1 hover:text-[var(--accent)] text-[var(--text-muted)] rounded transition-colors flex items-center"
          >
            <Cube size={12} />
          </button>

          {iconMenuOpen && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 p-1.5 w-56 max-h-48 overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-2xl grid grid-cols-6 gap-1 z-50">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  updateNodeData(id, { icon: undefined });
                  setIconMenuOpen(false);
                }}
                title="No Icon"
                className={`w-7 h-7 rounded flex items-center justify-center border transition-colors cursor-pointer ${
                  !data.icon
                    ? 'border-[var(--accent)] bg-[var(--surface-subtle)] text-[var(--text)]'
                    : 'border-transparent hover:bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                }`}
              >
                <X size={12} />
              </button>
              {NODE_ICONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateNodeData(id, { icon: item.id });
                    setIconMenuOpen(false);
                  }}
                  title={item.label}
                  className={`w-7 h-7 rounded flex items-center justify-center border transition-colors cursor-pointer ${
                    data.icon === item.id
                      ? 'border-[var(--accent)] bg-[var(--surface-subtle)] text-[var(--text)]'
                      : 'border-transparent hover:bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <NodeIcon icon={item.id} size={14} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative" ref={colorMenuRef}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIconMenuOpen(false);
              setColorMenuOpen(!colorMenuOpen);
            }}
            title="Node Tint Color"
            className="p-1 hover:text-[var(--accent)] text-[var(--text-muted)] rounded transition-colors flex items-center"
          >
            <Palette size={12} />
          </button>

          {colorMenuOpen && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-2xl flex items-center gap-1 z-50">
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch.name}
                  onClick={(e) => {
                    e.stopPropagation();
                    updateNodeData(id, { color: swatch.value || undefined });
                    setColorMenuOpen(false);
                  }}
                  title={swatch.name}
                  className={`w-4 h-4 rounded-full border transition-transform hover:scale-125 ${
                    (data.color || '') === swatch.value
                      ? 'border-[var(--accent)] scale-110'
                      : 'border-white/20'
                  }`}
                  style={{
                    backgroundColor: swatch.value || 'var(--surface-subtle)',
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <button
          onClick={handleDuplicate}
          title="Duplicate Node"
          className="p-1 hover:text-[var(--accent)] text-[var(--text-muted)] rounded transition-colors"
        >
          <Copy size={12} />
        </button>

        <div className="w-px h-3 bg-[var(--border)]" />

        <button
          onClick={(e) => {
            e.stopPropagation();
            removeNode(id);
          }}
          title="Delete Node"
          className="p-1 hover:text-red-400 text-[var(--text-muted)] rounded transition-colors"
        >
          <Trash size={12} />
        </button>
      </div>

      {/* Main Node Content */}
      {isEditing ? (
        <div className="p-2 flex items-center justify-center">
          <input
            ref={inputRef}
            type="text"
            value={labelValue}
            onChange={(e) => setLabelValue(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            className="w-full text-xs font-semibold text-center bg-[var(--surface-subtle)] border border-[var(--accent)] rounded px-1.5 py-1 text-[var(--text)] outline-none ring-1 ring-[var(--accent)] shadow-sm font-sans"
          />
        </div>
      ) : children ? (
        children
      ) : (
        <div className="px-3 py-2 text-center text-xs font-medium text-[var(--text)] select-none truncate">
          {data.label}
        </div>
      )}
    </div>
  );
}
