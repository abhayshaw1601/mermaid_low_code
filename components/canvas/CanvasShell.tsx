'use client';

import React, { useState, useCallback, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type ReactFlowInstance,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useGraphStore } from '@/stores/useGraphStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { THEMES } from '@/lib/themes';
import {
  buildCanvasSvg,
  renderSvgToPngBlob,
  triggerFileDownload,
} from '@/lib/canvasExport';
import {
  Plus,
  Sparkle,
  SquaresFour,
  ArrowUpRight,
  X,
  DownloadSimple,
} from '@phosphor-icons/react';
import type { CustomNode, CustomEdge, NodeShape, DiagramType, NodeIconId } from '@/types/graph';
import { nodeTypes } from './nodes';
import { edgeTypes } from './edges';
import { ContextMenu, type ContextMenuState } from '@/components/overlays/ContextMenu';
import type { CanvasTool } from '@/components/panels/Sidebar';

interface CanvasShellProps {
  snapToGrid: boolean;
  activeTool?: CanvasTool;
  onSelectTool?: (tool: CanvasTool) => void;
  onFitViewReady?: (fitViewFn: () => void) => void;
  onAddQuickNode: () => void;
  onOpenTemplates: () => void;
}

export function CanvasShell({
  snapToGrid,
  activeTool = 'select',
  onSelectTool,
  onFitViewReady,
  onAddQuickNode,
  onOpenTemplates,
}: CanvasShellProps) {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    setSelectedNodeId,
    setSelectedEdgeId,
  } = useGraphStore();

  const { theme } = useThemeStore();
  const [pendingSourceId, setPendingSourceId] = useState<string | null>(null);
  const [downloadingFormat, setDownloadingFormat] = useState<'svg' | 'png' | null>(null);
  const effectivePendingSourceId = activeTool === 'connect' ? pendingSourceId : null;
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    isOpen: false,
    x: 0,
    y: 0,
    type: 'pane',
  });

  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const reactFlowInstance = useRef<ReactFlowInstance<CustomNode, CustomEdge> | null>(null);

  const handleDownloadCanvasSvg = useCallback(() => {
    if (nodes.length === 0) return;
    setDownloadingFormat('svg');
    try {
      const tokens = THEMES[theme] || THEMES.dark;
      const rootEl = reactFlowWrapper.current?.querySelector('.react-flow') as HTMLElement | null;
      const { svg } = buildCanvasSvg(nodes, edges, tokens, rootEl);
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      triggerFileDownload(blob, `canvas-diagram-${Date.now()}.svg`);
    } catch (err) {
      console.error('Failed to export canvas SVG:', err);
    } finally {
      setDownloadingFormat(null);
    }
  }, [nodes, edges, theme]);

  const handleDownloadCanvasPng = useCallback(async () => {
    if (nodes.length === 0) return;
    setDownloadingFormat('png');
    try {
      const tokens = THEMES[theme] || THEMES.dark;
      const rootEl = reactFlowWrapper.current?.querySelector('.react-flow') as HTMLElement | null;
      const { svg, width, height } = buildCanvasSvg(nodes, edges, tokens, rootEl);
      const blob = await renderSvgToPngBlob(svg, width, height, 2);
      triggerFileDownload(blob, `canvas-diagram-${Date.now()}.png`);
    } catch (err) {
      console.error('Failed to export canvas PNG:', err);
    } finally {
      setDownloadingFormat(null);
    }
  }, [nodes, edges, theme]);

  const onInit = useCallback(
    (instance: ReactFlowInstance<CustomNode, CustomEdge>) => {
      reactFlowInstance.current = instance;
      instance.fitView({ padding: 0.2 });
      onFitViewReady?.(() => instance.fitView({ duration: 400, padding: 0.25 }));
    },
    [onFitViewReady]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: { id: string }) => {
      if (activeTool === 'connect') {
        if (!effectivePendingSourceId) {
          setPendingSourceId(node.id);
          setSelectedNodeId(node.id);
          setSelectedEdgeId(null);
          return;
        }
        if (effectivePendingSourceId === node.id) {
          setPendingSourceId(null);
          return;
        }
        onConnect({
          source: effectivePendingSourceId,
          target: node.id,
          sourceHandle: null,
          targetHandle: null,
        });
        setPendingSourceId(null);
        setSelectedNodeId(node.id);
        setSelectedEdgeId(null);
        return;
      }

      setSelectedNodeId(node.id);
      setSelectedEdgeId(null);
    },
    [activeTool, effectivePendingSourceId, onConnect, setSelectedNodeId, setSelectedEdgeId]
  );

  const onEdgeClick = useCallback(
    (_: React.MouseEvent, edge: { id: string }) => {
      setSelectedEdgeId(edge.id);
      setSelectedNodeId(null);
    },
    [setSelectedEdgeId, setSelectedNodeId]
  );

  const onPaneClick = useCallback(() => {
    setPendingSourceId(null);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setContextMenu((prev) => ({ ...prev, isOpen: false }));
  }, [setSelectedNodeId, setSelectedEdgeId]);

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: CustomNode) => {
      event.preventDefault();
      setSelectedNodeId(node.id);
      setSelectedEdgeId(null);
      setContextMenu({
        isOpen: true,
        x: event.clientX,
        y: event.clientY,
        type: 'node',
        nodeId: node.id,
      });
    },
    [setSelectedNodeId, setSelectedEdgeId]
  );

  const onPaneContextMenu = useCallback((event: MouseEvent | React.MouseEvent) => {
    event.preventDefault();
    setContextMenu({
      isOpen: true,
      x: event.clientX,
      y: event.clientY,
      type: 'pane',
    });
  }, []);

  // Drag-and-drop from sidebar palette onto canvas
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const rawData = event.dataTransfer.getData('application/reactflow');
      if (!rawData) return;

      try {
        const item = JSON.parse(rawData) as {
          shape: NodeShape;
          label: string;
          diagramType: DiagramType;
          icon?: NodeIconId;
        };

        if (!reactFlowInstance.current) return;

        // Convert viewport coordinates to flow graph canvas coordinates
        const rawPosition = reactFlowInstance.current.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });
        const position = snapToGrid
          ? {
              x: Math.round(rawPosition.x / 16) * 16,
              y: Math.round(rawPosition.y / 16) * 16,
            }
          : rawPosition;

        const newNodeId = `node_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 5)}`;
        const newNode: CustomNode = {
          id: newNodeId,
          type: item.shape,
          position,
          data: {
            label: item.label,
            shape: item.shape,
            diagramType: item.diagramType || 'flowchart',
            icon: item.icon,
          },
        };

        addNode(newNode);
        setSelectedNodeId(newNodeId);
      } catch (err) {
        console.error('Failed to parse dropped node item:', err);
      }
    },
    [addNode, setSelectedNodeId, snapToGrid]
  );

  return (
    <div
      ref={reactFlowWrapper}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`relative w-full h-full select-none bg-[var(--bg)] overflow-hidden ${
        activeTool === 'connect' ? 'cursor-crosshair' : ''
      }`}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={onInit}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        onNodeContextMenu={onNodeContextMenu}
        onPaneContextMenu={onPaneContextMenu}
        snapToGrid={snapToGrid}
        snapGrid={[16, 16]}
        defaultEdgeOptions={{
          type: 'custom',
          animated: false,
          style: { stroke: 'var(--edge)', strokeWidth: 2 },
        }}
        minZoom={0.2}
        maxZoom={2.5}
        fitView
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={snapToGrid ? 16 : 24}
          size={snapToGrid ? 1.5 : 1.3}
          color="var(--border)"
        />

        <Controls
          showInteractive={false}
          className="m-4 !left-16 rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-xl"
        />

        <MiniMap
          nodeColor={() => 'var(--edge)'}
          maskColor={theme === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(0, 0, 0, 0.6)'}
          className="m-4 !border !border-[var(--border)] !bg-[var(--surface)] rounded-lg shadow-xl"
          zoomable
          pannable
        />

        {activeTool === 'connect' && (
          <Panel position="top-center" className="mt-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--editor-accent)]/60 bg-[var(--surface)]/95 backdrop-blur-md text-xs text-[var(--text)] shadow-lg">
              <ArrowUpRight size={14} className="text-[var(--editor-accent)]" weight="bold" />
              <span>
                {effectivePendingSourceId
                  ? 'Source selected — click target node to connect'
                  : 'Connect mode — click source node, then target node'}
              </span>
              <button
                type="button"
                onClick={() => onSelectTool?.('select')}
                title="Exit connect mode (Esc)"
                className="p-0.5 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
              >
                <X size={12} />
              </button>
            </div>
          </Panel>
        )}

        {nodes.length > 0 && (
          <Panel position="top-right" className="m-3">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md p-1 shadow-[0_8px_24px_rgba(0,0,0,0.32)] flex items-center gap-0.5">
              <button
                type="button"
                onClick={handleDownloadCanvasSvg}
                disabled={downloadingFormat !== null}
                title="Download edited canvas as SVG"
                aria-label="Download Canvas SVG"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--editor-accent)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer disabled:opacity-50"
              >
                <DownloadSimple size={14} weight="bold" />
                <span>{downloadingFormat === 'svg' ? '...' : 'SVG'}</span>
              </button>

              <div className="w-px h-4 bg-[var(--border)]" />

              <button
                type="button"
                onClick={handleDownloadCanvasPng}
                disabled={downloadingFormat !== null}
                title="Download edited canvas as high-res PNG"
                aria-label="Download Canvas PNG"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--editor-accent)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer disabled:opacity-50"
              >
                <DownloadSimple size={14} weight="bold" />
                <span>{downloadingFormat === 'png' ? '...' : 'PNG'}</span>
              </button>
            </div>
          </Panel>
        )}

        {/* Empty Canvas Callout */}
        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="pointer-events-auto p-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md max-w-sm text-center shadow-2xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--editor-accent-soft)] border border-[var(--editor-accent)]/25 mx-auto flex items-center justify-center text-[var(--editor-accent)]">
                <Sparkle size={20} weight="duotone" />
              </div>
              <h3 className="text-sm font-semibold text-[var(--text)]">
                Canvas is Blank
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Drag any shape from the left palette, drop it here, or load a pre-built architecture template.
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenTemplates}
                  className="flex-1 py-2 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] font-semibold text-xs hover:border-[var(--editor-accent)] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <SquaresFour size={14} className="text-[var(--editor-accent)]" weight="bold" />
                  <span>Templates</span>
                </button>
                <button
                  onClick={onAddQuickNode}
                  className="flex-1 py-2 px-3 rounded-lg bg-[var(--editor-accent-solid)] text-white font-semibold text-xs hover:bg-[var(--editor-accent-hover)] transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Plus size={14} weight="bold" />
                  <span>Add Node</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </ReactFlow>

      {/* Right Click Context Menu */}
      <ContextMenu
        menu={contextMenu}
        onClose={() => setContextMenu((prev) => ({ ...prev, isOpen: false }))}
        onFitView={() => reactFlowInstance.current?.fitView({ duration: 400, padding: 0.25 })}
        onOpenTemplates={onOpenTemplates}
      />
    </div>
  );
}
