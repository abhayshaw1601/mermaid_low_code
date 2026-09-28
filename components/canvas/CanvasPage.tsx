'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { Topbar } from '@/components/layout/Topbar';
import { Sidebar } from '@/components/panels/Sidebar';
import { CanvasShell } from '@/components/canvas/CanvasShell';
import { CustomThemeModal } from '@/components/theme/CustomThemeModal';
import { useGraphStore } from '@/stores/useGraphStore';
import type { NodeShape, CustomNode } from '@/types/graph';

export function CanvasPage() {
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [customThemeModalOpen, setCustomThemeModalOpen] = useState(false);
  const { addNode, nodes, selectedNodeId, removeNode } = useGraphStore();

  const handleAddShape = useCallback(
    (shape: NodeShape, label: string) => {
      const id = `node_${Date.now().toString(36)}`;
      // Position offset so new nodes cascade naturally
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
        // Only if not focused in an input/textarea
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
      />

      <div className="flex flex-1 w-full h-[calc(100vh-3.5rem)] overflow-hidden">
        <Sidebar onAddShape={handleAddShape} />

        <main className="flex-1 h-full relative">
          <ReactFlowProvider>
            <CanvasShell
              snapToGrid={snapToGrid}
              onAddQuickNode={handleAddQuickNode}
            />
          </ReactFlowProvider>
        </main>
      </div>

      {/* Phase 4: Custom Theme Builder Modal */}
      <CustomThemeModal
        isOpen={customThemeModalOpen}
        onClose={() => setCustomThemeModalOpen(false)}
      />
    </div>
  );
}
