'use client';

import React, { useCallback, useRef } from 'react';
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
import { Plus, ArrowsIn, Sparkle } from '@phosphor-icons/react';
import type { CustomNode, CustomEdge } from '@/types/graph';

interface CanvasShellProps {
  snapToGrid: boolean;
  onAddQuickNode: () => void;
}

export function CanvasShell({ snapToGrid, onAddQuickNode }: CanvasShellProps) {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNodeId,
  } = useGraphStore();

  const reactFlowInstance = useRef<ReactFlowInstance<CustomNode, CustomEdge> | null>(null);

  const onInit = useCallback((instance: ReactFlowInstance<CustomNode, CustomEdge>) => {
    reactFlowInstance.current = instance;
    instance.fitView({ padding: 0.2 });
  }, []);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: { id: string }) => {
      setSelectedNodeId(node.id);
    },
    [setSelectedNodeId]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  return (
    <div className="relative w-full h-full select-none bg-[var(--bg)] overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={onInit}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        snapToGrid={snapToGrid}
        snapGrid={[16, 16]}
        defaultEdgeOptions={{
          animated: false,
          style: { stroke: 'var(--edge)', strokeWidth: 2 },
        }}
        minZoom={0.2}
        maxZoom={2.5}
        fitView
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.5}
          color="var(--border)"
        />

        <Controls
          showInteractive={false}
          className="m-4 rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-xl"
        />

        <MiniMap
          nodeColor={() => 'var(--accent)'}
          maskColor="rgba(0, 0, 0, 0.65)"
          className="m-4 !border !border-[var(--border)] !bg-[var(--surface)] rounded-lg shadow-xl"
          zoomable
          pannable
        />

        {/* Quick action floating pill on canvas */}
        <Panel position="top-right" className="m-4 flex items-center gap-2">
          <button
            onClick={onAddQuickNode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] shadow-lg hover:shadow-[var(--accent)]/10 transition-all cursor-pointer"
          >
            <Plus size={14} className="text-[var(--accent)]" weight="bold" />
            <span>Add Node</span>
          </button>

          <button
            onClick={() => reactFlowInstance.current?.fitView({ duration: 400, padding: 0.25 })}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--border)] text-xs text-[var(--text-muted)] hover:text-[var(--text)] shadow-lg transition-colors cursor-pointer"
            title="Fit View"
          >
            <ArrowsIn size={15} />
            <span className="hidden sm:inline">Fit</span>
          </button>
        </Panel>

        {/* Empty Canvas Callout */}
        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="pointer-events-auto p-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md max-w-sm text-center shadow-2xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] mx-auto flex items-center justify-center text-[var(--accent)]">
                <Sparkle size={20} weight="duotone" />
              </div>
              <h3 className="text-sm font-semibold text-[var(--text)]">
                Canvas is Blank
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Add nodes by clicking the button below or using the left panel to begin diagramming.
              </p>
              <button
                onClick={onAddQuickNode}
                className="w-full py-2 px-3 rounded-lg bg-[var(--accent)] text-[var(--bg)] font-semibold text-xs hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus size={14} weight="bold" />
                <span>Create First Node</span>
              </button>
            </div>
          </div>
        )}
      </ReactFlow>
    </div>
  );
}
