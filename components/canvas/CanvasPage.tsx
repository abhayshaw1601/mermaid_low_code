'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { Topbar } from '@/components/layout/Topbar';
import { Sidebar } from '@/components/panels/Sidebar';
import { CanvasShell } from '@/components/canvas/CanvasShell';
import { CodePanel } from '@/components/panels/CodePanel';
import { PreviewPanel } from '@/components/panels/PreviewPanel';
import { CustomThemeModal } from '@/components/theme/CustomThemeModal';
import { useGraphStore } from '@/stores/useGraphStore';
import { graphToMermaid } from '@/lib/graphToMermaid';
import { mermaidToGraph } from '@/lib/mermaidToGraph';
import type { NodeShape, CustomNode } from '@/types/graph';

export function CanvasPage() {
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [customThemeModalOpen, setCustomThemeModalOpen] = useState(false);
  const [isCodeOpen, setIsCodeOpen] = useState(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState(true);
  const [parseError, setParseError] = useState<string | null>(null);

  const {
    nodes,
    edges,
    diagramType,
    selectedNodeId,
    removeNode,
    addNode,
    setNodes,
    setEdges,
  } = useGraphStore();

  // Mermaid code state
  const [mermaidCode, setMermaidCode] = useState(() =>
    graphToMermaid(nodes, edges, diagramType)
  );

  // Sync direction lock to avoid infinite loops between canvas & code
  const syncSource = useRef<'canvas' | 'code'>('canvas');

  // Canvas -> Code: whenever graph store changes, sync to code if canvas initiated the change
  useEffect(() => {
    if (syncSource.current === 'code') return;
    const generated = graphToMermaid(nodes, edges, diagramType);
    setMermaidCode(generated);
  }, [nodes, edges, diagramType]);

  // Code -> Canvas: user typed in the code editor
  const handleCodeChange = useCallback(
    (newCode: string) => {
      setMermaidCode(newCode);
      syncSource.current = 'code';

      try {
        const parsed = mermaidToGraph(newCode);
        if (parsed) {
          setNodes(parsed.nodes);
          setEdges(parsed.edges);
          setParseError(null);
        } else {
          setParseError('Unable to extract valid nodes or edges from Mermaid text.');
        }
      } catch (err: unknown) {
        setParseError((err as Error).message || 'Syntax error in Mermaid text.');
      }

      // Reset sync source flag after render tick
      requestAnimationFrame(() => {
        syncSource.current = 'canvas';
      });
    },
    [setNodes, setEdges]
  );

  const handleAddShape = useCallback(
    (shape: NodeShape, label: string) => {
      const id = `node_${Date.now().toString(36)}`;
      const offset = (nodes.length % 6) * 35;
      const newNode: CustomNode = {
        id,
        type: shape,
        position: {
          x: 240 + offset,
          y: 140 + offset,
        },
        data: {
          label: `${label} ${nodes.length + 1}`,
          shape,
          diagramType: 'flowchart',
        },
      };
      addNode(newNode);
    },
    [addNode, nodes.length]
  );

  const handleAddQuickNode = useCallback(() => {
    handleAddShape('rect', 'Process Step');
  }, [handleAddShape]);

  // Global keyboard shortcuts (Delete selected node)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNodeId) {
        const tag = (document.activeElement?.tagName || '').toLowerCase();
        if (tag !== 'input' && tag !== 'textarea') {
          removeNode(selectedNodeId);
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, removeNode]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      <Topbar
        snapToGrid={snapToGrid}
        onToggleSnapToGrid={() => setSnapToGrid(!snapToGrid)}
        onOpenCustomModal={() => setCustomThemeModalOpen(true)}
        isCodeOpen={isCodeOpen}
        onToggleCode={() => setIsCodeOpen(!isCodeOpen)}
        isPreviewOpen={isPreviewOpen}
        onTogglePreview={() => setIsPreviewOpen(!isPreviewOpen)}
      />

      <div className="flex flex-1 w-full h-[calc(100vh-3.5rem)] overflow-hidden">
        {/* Left: Shape Palette */}
        <Sidebar onAddShape={handleAddShape} />

        {/* Center: Canvas + Bottom Preview Drawer */}
        <div className="flex-1 flex flex-col h-full relative overflow-hidden">
          <main className="flex-1 h-full relative overflow-hidden">
            <ReactFlowProvider>
              <CanvasShell
                snapToGrid={snapToGrid}
                onAddQuickNode={handleAddQuickNode}
              />
            </ReactFlowProvider>
          </main>

          {/* Bottom: Official Mermaid SVG Preview Drawer */}
          <PreviewPanel
            code={mermaidCode}
            isOpen={isPreviewOpen}
            onToggle={() => setIsPreviewOpen(false)}
            onParseError={(err) => setParseError(err)}
          />
        </div>

        {/* Right: Live Mermaid Code Editor Drawer */}
        <CodePanel
          code={mermaidCode}
          onChange={handleCodeChange}
          isOpen={isCodeOpen}
          onToggle={() => setIsCodeOpen(false)}
          parseError={parseError}
        />
      </div>

      {/* Theme Builder Modal */}
      <CustomThemeModal
        isOpen={customThemeModalOpen}
        onClose={() => setCustomThemeModalOpen(false)}
      />
    </div>
  );
}
