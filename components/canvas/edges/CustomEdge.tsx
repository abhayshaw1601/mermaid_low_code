'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from '@xyflow/react';
import { Trash, PencilSimple, Plus, Check, LineSegments } from '@phosphor-icons/react';
import { useGraphStore } from '@/stores/useGraphStore';
import type { CustomEdge as CustomEdgeType } from '@/types/graph';

export function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  selected,
  data,
  label: defaultLabel,
}: EdgeProps<CustomEdgeType>) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const {
    selectedEdgeId,
    setSelectedEdgeId,
    setSelectedNodeId,
    removeEdge,
    updateEdgeLabel,
    updateEdgeStyle,
  } = useGraphStore();

  const isSelected = selected || selectedEdgeId === id;
  const edgeLabel = (data?.label as string) || (typeof defaultLabel === 'string' ? defaultLabel : '') || '';

  const [isHovered, setIsHovered] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [inputText, setInputText] = useState(edgeLabel);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInputText(edgeLabel);
  }, [edgeLabel]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleEdgeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedEdgeId(id);
    setSelectedNodeId(null);
  };

  const handleSaveLabel = () => {
    updateEdgeLabel(id, inputText);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveLabel();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setInputText(edgeLabel);
      setIsEditing(false);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    removeEdge(id);
  };

  const isDashed = data?.style === 'dashed';

  const handleToggleStyle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextStyle = data?.style === 'dashed' ? 'solid' : 'dashed';
    updateEdgeStyle(id, nextStyle);
  };

  return (
    <>
      {/* Invisible wider hit-box path for easy clicking and hover detection */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={24}
        className="cursor-pointer"
        onClick={handleEdgeClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      />

      {/* Visible styled edge stroke */}
      <BaseEdge
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          stroke: isSelected ? 'var(--accent)' : isHovered ? 'var(--accent-secondary)' : style.stroke || 'var(--edge)',
          strokeWidth: isSelected ? 2.5 : isHovered ? 2.2 : 2,
          strokeDasharray: isDashed ? '6 4' : undefined,
          transition: 'stroke 0.15s ease, stroke-width 0.15s ease',
        }}
      />

      {/* Interactive Edge Label & Action Renderer */}
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className="nodrag nopan flex items-center gap-1 z-30 select-none"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {isEditing ? (
            /* Inline label editing input */
            <div className="flex items-center gap-1 bg-[var(--surface)] border-2 border-[var(--accent)] rounded-lg p-0.5 shadow-2xl animate-in fade-in zoom-in-95 duration-100">
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={handleSaveLabel}
                placeholder="Edge text..."
                className="w-24 px-2 py-0.5 text-xs bg-transparent text-[var(--text)] outline-none font-mono"
              />
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleSaveLabel}
                title="Save label"
                className="p-1 rounded bg-[var(--accent)] text-[var(--bg)] hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Check size={12} weight="bold" />
              </button>
            </div>
          ) : edgeLabel ? (
            /* Existing label badge with edit, style & delete controls */
            <div
              onClick={handleEdgeClick}
              onDoubleClick={() => setIsEditing(true)}
              className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium border shadow-lg transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)] shadow-[var(--accent)]/10 ring-2 ring-[var(--accent)]/30'
                  : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:border-[var(--accent)]'
              }`}
              title="Double-click to edit text"
            >
              <span>{edgeLabel}</span>

              {/* Action buttons on hover or selection */}
              {(isHovered || isSelected) && (
                <div className="flex items-center gap-1 pl-1 border-l border-[var(--border)]">
                  <button
                    onClick={handleToggleStyle}
                    title={isDashed ? 'Switch to Solid Line' : 'Switch to Dashed Line'}
                    className="p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    <LineSegments size={11} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsEditing(true);
                    }}
                    title="Edit text"
                    className="p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    <PencilSimple size={11} />
                  </button>
                  <button
                    onClick={handleDelete}
                    title="Delete edge"
                    className="p-0.5 rounded text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-colors cursor-pointer"
                  >
                    <Trash size={11} />
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* No label yet: Show subtle action pill when hovered or selected */
            (isHovered || isSelected) && (
              <div
                onClick={handleEdgeClick}
                className="flex items-center gap-1 p-0.5 rounded-full bg-[var(--surface)]/95 border border-[var(--border)] shadow-xl backdrop-blur-sm animate-in fade-in zoom-in-95 duration-100"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsEditing(true);
                  }}
                  title="Add text to edge"
                  className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold text-[var(--accent)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
                >
                  <Plus size={11} weight="bold" />
                  <span>Text</span>
                </button>
                <button
                  onClick={handleToggleStyle}
                  title={isDashed ? 'Switch to Solid Line' : 'Switch to Dashed Line'}
                  className="p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
                >
                  <LineSegments size={11} />
                </button>
                <button
                  onClick={handleDelete}
                  title="Delete edge"
                  className="p-1 rounded-full text-[var(--text-muted)] hover:text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer"
                >
                  <Trash size={11} />
                </button>
              </div>
            )
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
