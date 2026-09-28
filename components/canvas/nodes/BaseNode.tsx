'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { useGraphStore } from '@/stores/useGraphStore';
import { PencilSimple, Trash } from '@phosphor-icons/react';
import type { NodeData } from '@/types/graph';

interface BaseNodeProps extends NodeProps {
  data: NodeData;
  className?: string;
  children?: React.ReactNode;
}

export function BaseNode({
  id,
  data,
  selected,
  className = '',
  children,
}: BaseNodeProps) {
  const { updateNodeData, removeNode } = useGraphStore();
  const [isEditing, setIsEditing] = useState(false);
  const [labelValue, setLabelValue] = useState(data.label || '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLabelValue(data.label || '');
  }, [data.label]);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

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

  return (
    <div
      onDoubleClick={(e) => {
        e.stopPropagation();
        setIsEditing(true);
      }}
      className={`group relative min-w-[120px] transition-all duration-150 ${className}`}
      style={{
        backgroundColor: data.color || 'var(--surface)',
      }}
    >
      {/* 4 Connection Handles (Top, Right, Bottom, Left) */}
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        className="!w-2.5 !h-2.5 !border-2 !border-[var(--bg)] !bg-[var(--accent)] hover:!scale-125 !transition-transform"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!w-2.5 !h-2.5 !border-2 !border-[var(--bg)] !bg-[var(--accent)] hover:!scale-125 !transition-transform"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        className="!w-2.5 !h-2.5 !border-2 !border-[var(--bg)] !bg-[var(--accent)] hover:!scale-125 !transition-transform"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!w-2.5 !h-2.5 !border-2 !border-[var(--bg)] !bg-[var(--accent)] hover:!scale-125 !transition-transform"
      />

      {/* Floating Toolbar on Hover / Selection */}
      <div
        className={`absolute -top-8 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[var(--surface)] border border-[var(--border)] rounded-md px-1.5 py-0.5 shadow-lg z-50 transition-opacity ${
          selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto'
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
