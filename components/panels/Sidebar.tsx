'use client';

import React, { useState } from 'react';
import {
  Plus,
  Cursor,
  Square,
  Circle,
  Diamond,
  ArrowUpRight,
  MagicWand,
  TextT,
  Stack,
  Scan,
  Code,
  X,
  Trash,
  DotsSixVertical,
  Note,
  Database,
  User,
  Shapes,
  SquaresFour,
  Cube,
  MagnifyingGlass,
} from '@phosphor-icons/react';
import { useGraphStore } from '@/stores/useGraphStore';
import { NODE_TYPES, type NodeTypeDef } from '@/lib/nodeTypes';
import { NODE_ICONS } from '@/lib/nodeIcons';
import { NodeIcon } from '@/components/canvas/nodes/NodeIcon';
import type { DiagramType, NodeIconId, NodeShape } from '@/types/graph';

export type CanvasTool = 'select' | 'connect';
export type SidebarPopoverTab = 'shapes' | 'icons' | 'elements' | null;

interface SidebarProps {
  activeTool: CanvasTool;
  onSelectTool: (tool: CanvasTool) => void;
  onAddShape: (
    shape: NodeShape,
    label: string,
    shapeDiagramType?: DiagramType,
    icon?: NodeIconId
  ) => void;
  onAutoLayout: () => void;
  onFitView: () => void;
  onOpenTemplates: () => void;
  onToggleCode: () => void;
  isCodeOpen: boolean;
  popoverTab: SidebarPopoverTab;
  onChangePopoverTab: (tab: SidebarPopoverTab) => void;
}

interface RailButtonProps {
  icon: React.ReactNode;
  label: string;
  shortcut?: string;
  shortcutAlign?: 'corner' | 'bottom';
  isActive?: boolean;
  showTooltip?: boolean;
  onClick?: () => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
}

function RailButton({
  icon,
  label,
  shortcut,
  shortcutAlign = 'corner',
  isActive = false,
  showTooltip = true,
  onClick,
  draggable = false,
  onDragStart,
}: RailButtonProps) {
  return (
    <button
      type="button"
      draggable={draggable}
      onDragStart={onDragStart}
      onClick={onClick}
      aria-label={label}
      className={`group relative w-[34px] h-[34px] rounded-lg flex items-center justify-center transition-colors cursor-pointer select-none ${
        draggable ? 'active:cursor-grabbing' : ''
      } ${
        isActive
          ? 'bg-[var(--editor-accent-soft)] text-[var(--editor-accent)] ring-1 ring-[var(--editor-accent)]/40 shadow-xs'
          : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)]/70'
      }`}
    >
      <span className={shortcutAlign === 'bottom' ? '-translate-y-1' : ''}>
        {icon}
      </span>

      {shortcut &&
        (shortcutAlign === 'bottom' ? (
          <span
            className={`absolute bottom-[3px] inset-x-0 text-center text-[7px] font-mono font-semibold leading-none tracking-tighter pointer-events-none ${
              isActive ? 'text-[var(--editor-accent)]' : 'text-[var(--text-muted)]/75'
            }`}
          >
            {shortcut}
          </span>
        ) : (
          <span
            className={`absolute bottom-[3px] right-[4px] text-[8.5px] font-mono font-semibold leading-none tracking-tighter pointer-events-none ${
              isActive ? 'text-[var(--editor-accent)]' : 'text-[var(--text-muted)]/75'
            }`}
          >
            {shortcut}
          </span>
        ))}

      {/* Hover Tooltip (hidden while side popover is open so it never overlaps) */}
      {showTooltip && (
        <span className="pointer-events-none absolute left-full ml-2.5 px-2 py-1 rounded-md border border-[var(--border)] bg-[var(--surface)] text-[11px] font-medium text-[var(--text)] shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-100 z-50 flex items-center gap-1.5">
          <span>{label}</span>
          {shortcut && (
            <kbd className="px-1 py-0.5 rounded bg-[var(--surface-subtle)] border border-[var(--border)] text-[9.5px] font-mono text-[var(--editor-accent)]">
              {shortcut}
            </kbd>
          )}
        </span>
      )}
    </button>
  );
}

export function Sidebar({
  activeTool,
  onSelectTool,
  onAddShape,
  onAutoLayout,
  onFitView,
  onOpenTemplates,
  onToggleCode,
  isCodeOpen,
  popoverTab,
  onChangePopoverTab,
}: SidebarProps) {
  const {
    nodes,
    edges,
    diagramType,
    selectedNodeId,
    removeNode,
    setSelectedNodeId,
  } = useGraphStore();

  const [hoveredShapeHint, setHoveredShapeHint] = useState<string | null>(null);
  const [iconQuery, setIconQuery] = useState('');

  const filteredIcons = NODE_ICONS.filter(
    (item) =>
      item.label.toLowerCase().includes(iconQuery.trim().toLowerCase()) ||
      item.id.toLowerCase().includes(iconQuery.trim().toLowerCase()) ||
      item.category.toLowerCase().includes(iconQuery.trim().toLowerCase())
  );

  const getShapeIcon = (shape: NodeShape, size = 16) => {
    switch (shape) {
      case 'rect':
        return <Square size={size} weight="regular" />;
      case 'diamond':
        return <Diamond size={size} weight="regular" />;
      case 'round':
        return <Circle size={size} weight="regular" />;
      case 'stadium':
        return <div className="w-4 h-2.5 rounded-full border-[1.75px] border-current" />;
      case 'actor':
        return <User size={size} weight="regular" />;
      case 'note':
        return <Note size={size} weight="regular" />;
      case 'entity':
        return <Database size={size} weight="regular" />;
      case 'class':
        return <Code size={size} weight="regular" />;
      default:
        return <Square size={size} weight="regular" />;
    }
  };

  const makeDragStart =
    (
      shape: NodeShape,
      label: string,
      itemDiagramType: DiagramType,
      icon?: NodeIconId
    ) =>
    (event: React.DragEvent) => {
      event.dataTransfer.setData(
        'application/reactflow',
        JSON.stringify({
          shape,
          label,
          diagramType: itemDiagramType,
          icon,
        })
      );
      event.dataTransfer.effectAllowed = 'move';
    };

  const getContextShape = (): NodeTypeDef => {
    switch (diagramType) {
      case 'sequence':
        return NODE_TYPES.find((n) => n.shape === 'note') || NODE_TYPES[0];
      case 'er':
        return NODE_TYPES.find((n) => n.shape === 'entity') || NODE_TYPES[0];
      case 'classDiagram':
        return NODE_TYPES.find((n) => n.shape === 'class') || NODE_TYPES[0];
      case 'flowchart':
      default:
        return NODE_TYPES.find((n) => n.shape === 'stadium') || NODE_TYPES[3];
    }
  };

  const contextShape = getContextShape();
  const activeShapes = NODE_TYPES.filter((item) => item.diagramType === diagramType);
  const otherShapes = NODE_TYPES.filter((item) => item.diagramType !== diagramType);

  const togglePopover = (tab: Exclude<SidebarPopoverTab, null>) => {
    onChangePopoverTab(popoverTab === tab ? null : tab);
  };

  const groupClass =
    'rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md p-1 shadow-[0_8px_24px_rgba(0,0,0,0.32)] flex flex-col gap-0.5';

  return (
    <aside
      aria-label="Canvas Tool Sidebar"
      className="absolute left-3 top-3 bottom-3 z-20 flex items-start gap-2.5 pointer-events-none select-none"
    >
      {/* Floating 4-Group Vertical Icon Rail */}
      <div className="flex flex-col gap-1.5 pointer-events-auto">
        {/* Group 1: Quick Add / Shape Palette */}
        <div className={groupClass}>
          <RailButton
            icon={<Plus size={18} weight="regular" />}
            label="Add Shape Palette"
            shortcut="/"
            isActive={popoverTab === 'shapes'}
            showTooltip={!popoverTab}
            onClick={() => togglePopover('shapes')}
          />
        </div>

        {/* Group 2: Templates Gallery */}
        <div className={groupClass}>
          <RailButton
            icon={<SquaresFour size={17} weight="regular" />}
            label="Templates Gallery"
            shortcut="CTRLJ"
            shortcutAlign="bottom"
            showTooltip={!popoverTab}
            onClick={onOpenTemplates}
          />
        </div>

        {/* Group 3: Primary Canvas Tools & Shapes */}
        <div className={groupClass}>
          <RailButton
            icon={<Cursor size={17} weight="regular" />}
            label="Select & Move"
            shortcut="V"
            isActive={activeTool === 'select' && !popoverTab}
            showTooltip={!popoverTab}
            onClick={() => onSelectTool('select')}
          />

          <RailButton
            icon={<Square size={17} weight="regular" />}
            label="Rectangle Node (Click or Drag)"
            shortcut="R"
            showTooltip={!popoverTab}
            draggable
            onDragStart={makeDragStart('rect', 'Process Step', 'flowchart')}
            onClick={() => {
              onSelectTool('select');
              onAddShape('rect', 'Process Step', 'flowchart');
            }}
          />

          <RailButton
            icon={<Circle size={17} weight="regular" />}
            label="Round Node (Click or Drag)"
            shortcut="O"
            showTooltip={!popoverTab}
            draggable
            onDragStart={makeDragStart('round', 'Operation', 'flowchart')}
            onClick={() => {
              onSelectTool('select');
              onAddShape('round', 'Operation', 'flowchart');
            }}
          />

          <RailButton
            icon={<Diamond size={17} weight="regular" />}
            label="Decision Diamond (Click or Drag)"
            shortcut="D"
            showTooltip={!popoverTab}
            draggable
            onDragStart={makeDragStart('diamond', 'Is Valid?', 'flowchart')}
            onClick={() => {
              onSelectTool('select');
              onAddShape('diamond', 'Is Valid?', 'flowchart');
            }}
          />

          <RailButton
            icon={<ArrowUpRight size={17} weight="regular" />}
            label="Connect Nodes"
            shortcut="A"
            isActive={activeTool === 'connect'}
            showTooltip={!popoverTab}
            onClick={() =>
              onSelectTool(activeTool === 'connect' ? 'select' : 'connect')
            }
          />

          <RailButton
            icon={<MagicWand size={17} weight="regular" />}
            label="Auto-Layout (Dagre)"
            shortcut="L"
            showTooltip={!popoverTab}
            onClick={onAutoLayout}
          />

          <RailButton
            icon={<TextT size={17} weight="regular" />}
            label={`Add ${contextShape.label} (Click or Drag)`}
            shortcut="T"
            showTooltip={!popoverTab}
            draggable
            onDragStart={makeDragStart(
              contextShape.shape,
              contextShape.defaultLabel,
              contextShape.diagramType
            )}
            onClick={() => {
              onSelectTool('select');
              onAddShape(
                contextShape.shape,
                contextShape.defaultLabel,
                contextShape.diagramType
              );
            }}
          />

          <RailButton
            icon={<Stack size={17} weight="regular" />}
            label={`Inspect Elements (${nodes.length})`}
            shortcut="I"
            isActive={popoverTab === 'elements'}
            showTooltip={!popoverTab}
            onClick={() => togglePopover('elements')}
          />
        </div>

        {/* Group 4: View & Code Utilities */}
        <div className={groupClass}>
          <RailButton
            icon={<Scan size={17} weight="regular" />}
            label="Fit Canvas to View"
            shortcut="F"
            showTooltip={!popoverTab}
            onClick={onFitView}
          />

          <RailButton
            icon={<Code size={17} weight="regular" />}
            label="Toggle Mermaid Code"
            shortcut="C"
            isActive={isCodeOpen}
            showTooltip={!popoverTab}
            onClick={onToggleCode}
          />
        </div>
      </div>

      {/* Floating Palette & Elements Popover */}
      {popoverTab && (
        <div className="pointer-events-auto w-80 max-h-full rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-left-2 duration-150">
          {/* Header Tabs */}
          <div className="px-2.5 py-2 border-b border-[var(--border)] bg-[var(--surface-subtle)]/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-0.5 bg-[var(--surface)] p-0.5 rounded-lg border border-[var(--border)]">
              <button
                type="button"
                onClick={() => onChangePopoverTab('shapes')}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  popoverTab === 'shapes'
                    ? 'bg-[var(--editor-accent-soft)] text-[var(--editor-accent)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <Shapes size={13} weight="bold" />
                <span>Shapes</span>
              </button>

              <button
                type="button"
                onClick={() => onChangePopoverTab('icons')}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  popoverTab === 'icons'
                    ? 'bg-[var(--editor-accent-soft)] text-[var(--editor-accent)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <Cube size={13} weight="bold" />
                <span>Icons</span>
              </button>

              <button
                type="button"
                onClick={() => onChangePopoverTab('elements')}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  popoverTab === 'elements'
                    ? 'bg-[var(--editor-accent-soft)] text-[var(--editor-accent)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <Stack size={13} weight="bold" />
                <span>Elements</span>
                <span className="text-[10px] font-mono px-1 rounded bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text-muted)]">
                  {nodes.length}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onChangePopoverTab(null)}
              title="Close (Esc)"
              className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          {/* Popover Body */}
          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            {popoverTab === 'icons' ? (
              <div className="space-y-3">
                <div className="relative">
                  <MagnifyingGlass
                    size={13}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                  />
                  <input
                    type="text"
                    value={iconQuery}
                    onChange={(e) => setIconQuery(e.target.value)}
                    placeholder="Search icons (kafka, redis, server...)"
                    className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
                  />
                </div>

                {filteredIcons.length === 0 ? (
                  <div className="p-4 rounded-lg border border-dashed border-[var(--border)] text-center text-xs text-[var(--text-muted)]">
                    No matching icons
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5">
                    {filteredIcons.map((item) => (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={makeDragStart(
                          item.defaultShape,
                          item.label,
                          'flowchart',
                          item.id
                        )}
                        onClick={() =>
                          onAddShape(
                            item.defaultShape,
                            item.label,
                            'flowchart',
                            item.id
                          )
                        }
                        onMouseEnter={() => setHoveredShapeHint(item.description)}
                        onMouseLeave={() => setHoveredShapeHint(null)}
                        className="group flex items-center gap-2 p-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)]/70 hover:border-[var(--editor-accent)] hover:bg-[var(--surface)] transition-colors cursor-grab active:cursor-grabbing"
                      >
                        <div className="w-7 h-7 rounded-md bg-[var(--surface)] border border-[var(--border)] group-hover:border-[var(--editor-accent)]/60 group-hover:text-[var(--editor-accent)] flex items-center justify-center text-[var(--text)] shrink-0 transition-colors">
                          <NodeIcon icon={item.id} size={15} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium text-[var(--text)] truncate">
                            {item.label}
                          </div>
                          <div className="text-[9.5px] font-mono text-[var(--text-muted)] capitalize truncate">
                            {item.category}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : popoverTab === 'shapes' ? (
              <>
                <div>
                  <div className="flex items-center justify-between text-[10.5px] font-medium text-[var(--text-muted)] mb-2 uppercase tracking-wider">
                    <span>{diagramType} Shapes</span>
                    <span className="font-mono text-[10px]">Drag or click</span>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5">
                    {activeShapes.map((item) => (
                      <div
                        key={item.shape}
                        draggable
                        onDragStart={makeDragStart(
                          item.shape,
                          item.defaultLabel,
                          item.diagramType
                        )}
                        onMouseEnter={() => setHoveredShapeHint(item.description)}
                        onMouseLeave={() => setHoveredShapeHint(null)}
                        className="group flex items-center gap-2 p-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)]/70 hover:border-[var(--editor-accent)] hover:bg-[var(--surface)] transition-all cursor-grab active:cursor-grabbing"
                      >
                        <div className="text-[var(--text-muted)] group-hover:text-[var(--editor-accent)] transition-colors">
                          <DotsSixVertical size={15} />
                        </div>

                        <div className="w-7 h-7 rounded-md bg-[var(--surface)] border border-[var(--border)] group-hover:border-[var(--editor-accent)] group-hover:text-[var(--editor-accent)] flex items-center justify-center text-[var(--text-muted)] shrink-0 transition-colors">
                          {getShapeIcon(item.shape, 15)}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium text-[var(--text)] group-hover:text-[var(--editor-accent)] truncate transition-colors">
                            {item.label}
                          </div>
                          <p className="text-[10px] text-[var(--text-muted)] truncate font-mono">
                            {item.mermaidToken.replace('label', item.defaultLabel)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onAddShape(item.shape, item.defaultLabel, item.diagramType)
                          }
                          title="Click to add to canvas"
                          className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
                        >
                          <Plus size={14} weight="bold" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {otherShapes.length > 0 && (
                  <div>
                    <div className="text-[10.5px] font-medium text-[var(--text-muted)] mb-2 uppercase tracking-wider">
                      Other Diagram Shapes
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {otherShapes.map((item) => (
                        <div
                          key={item.shape}
                          draggable
                          onDragStart={makeDragStart(
                            item.shape,
                            item.defaultLabel,
                            item.diagramType
                          )}
                          onMouseEnter={() => setHoveredShapeHint(item.description)}
                          onMouseLeave={() => setHoveredShapeHint(null)}
                          className="group flex items-center gap-2 p-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)]/50 hover:border-[var(--accent)] hover:bg-[var(--surface)] transition-all cursor-grab active:cursor-grabbing"
                        >
                          <div className="text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors">
                            <DotsSixVertical size={15} />
                          </div>

                          <div className="w-7 h-7 rounded-md bg-[var(--surface)] border border-[var(--border)] group-hover:border-[var(--accent)] group-hover:text-[var(--accent)] flex items-center justify-center text-[var(--text-muted)] shrink-0 transition-colors">
                            {getShapeIcon(item.shape, 15)}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-[var(--text)] group-hover:text-[var(--accent)] truncate transition-colors">
                              {item.label}
                            </div>
                            <span className="text-[9.5px] px-1 py-0.2 rounded bg-[var(--surface)] text-[var(--text-muted)] border border-[var(--border)] font-mono">
                              {item.diagramType}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onAddShape(item.shape, item.defaultLabel, item.diagramType)
                            }
                            title="Click to add"
                            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
                          >
                            <Plus size={14} weight="bold" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </>
            ) : (
              <div>
                <div className="flex items-center justify-between text-[10.5px] font-medium text-[var(--text-muted)] mb-2 uppercase tracking-wider">
                  <span>Canvas Elements</span>
                  <span className="font-mono text-[10px]">
                    {nodes.length} nodes · {edges.length} edges
                  </span>
                </div>

                {nodes.length === 0 ? (
                  <div className="p-4 rounded-lg border border-dashed border-[var(--border)] text-center text-xs text-[var(--text-muted)]">
                    No nodes on canvas
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {nodes.map((node) => {
                      const isSelected = selectedNodeId === node.id;
                      return (
                        <div
                          key={node.id}
                          onClick={() => setSelectedNodeId(node.id)}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                            isSelected
                              ? 'border-[var(--accent)] bg-[var(--surface-subtle)] text-[var(--accent)] font-medium'
                              : 'border-[var(--border)] bg-[var(--surface-subtle)]/50 text-[var(--text)] hover:border-[var(--text-muted)]'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                            <span className="truncate">{node.data?.label || node.id}</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeNode(node.id);
                            }}
                            title="Delete Node"
                            className="text-[var(--text-muted)] hover:text-red-400 p-0.5 rounded transition-colors ml-1 cursor-pointer"
                          >
                            <Trash size={13} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {(popoverTab === 'shapes' || popoverTab === 'icons') && (
            <div className="h-9 px-3 border-t border-[var(--border)] bg-[var(--surface-subtle)]/60 flex items-center shrink-0">
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                {hoveredShapeHint || 'Drag onto canvas or click to add'}
              </p>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
