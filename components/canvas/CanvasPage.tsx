'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { Topbar } from '@/components/layout/Topbar';
import { Sidebar, type CanvasTool, type SidebarPopoverTab } from '@/components/panels/Sidebar';
import { CanvasShell } from '@/components/canvas/CanvasShell';
import { CodePanel } from '@/components/panels/CodePanel';
import { PreviewPanel } from '@/components/panels/PreviewPanel';
import { ShortcutsModal } from '@/components/overlays/ShortcutsModal';
import { ExportModal } from '@/components/overlays/ExportModal';
import { ShareModal } from '@/components/overlays/ShareModal';
import { TemplatesModal } from '@/components/overlays/TemplatesModal';
import { useGraphStore } from '@/stores/useGraphStore';
import { graphToMermaid } from '@/lib/graphToMermaid';
import { mermaidToGraph } from '@/lib/mermaidToGraph';
import { applyDagreLayout } from '@/lib/dagre';
import { decodeGraphState } from '@/lib/share';
import type { NodeShape, CustomNode, DiagramType, NodeIconId } from '@/types/graph';

interface CanvasPageProps {
  openTemplatesInitially?: boolean;
}

export function CanvasPage({ openTemplatesInitially = false }: CanvasPageProps) {
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [templatesModalOpen, setTemplatesModalOpen] = useState(openTemplatesInitially);
  const [activeTool, setActiveTool] = useState<CanvasTool>('select');
  const [popoverTab, setPopoverTab] = useState<SidebarPopoverTab>(null);
  const [isCodeOpen, setIsCodeOpen] = useState(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState(true);
  const [parseError, setParseError] = useState<string | null>(null);
  const fitViewRef = useRef<(() => void) | null>(null);

  // Splitter resizable dimensions
  const [codePanelWidth, setCodePanelWidth] = useState(380);
  const [previewHeight, setPreviewHeight] = useState(280);
  const [isPreviewMaximized, setIsPreviewMaximized] = useState(false);

  const {
    nodes,
    edges,
    diagramType,
    selectedNodeId,
    selectedEdgeId,
    removeNode,
    removeEdge,
    addNode,
    setNodes,
    setEdges,
    setDiagramType,
  } = useGraphStore();

  // Restore state from URL query parameter ?state=... on initial client load
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const stateParam = urlParams.get('state');
      if (stateParam) {
        const decoded = decodeGraphState(stateParam);
        if (decoded && decoded.nodes.length > 0) {
          setNodes(decoded.nodes);
          setEdges(decoded.edges);
          setDiagramType(decoded.diagramType);
        }
      }
    }
  }, [setNodes, setEdges, setDiagramType]);

  // Mermaid code state
  const [mermaidCode, setMermaidCode] = useState(() =>
    graphToMermaid(nodes, edges, diagramType)
  );

  // Sync direction lock to avoid infinite loops between canvas & code
  const syncSource = useRef<'canvas' | 'code'>('canvas');

  // Canvas -> Code sync
  useEffect(() => {
    if (syncSource.current === 'code') return;
    const generated = graphToMermaid(nodes, edges, diagramType);
    setMermaidCode(generated);
  }, [nodes, edges, diagramType]);

  // Code -> Canvas sync
  const handleCodeChange = useCallback(
    (newCode: string) => {
      setMermaidCode(newCode);
      syncSource.current = 'code';

      try {
        const parsed = mermaidToGraph(newCode);
        if (parsed) {
          const existingById = new Map(nodes.map((n) => [n.id, n]));
          const mergedNodes = parsed.nodes.map((parsedNode) => {
            const prev = existingById.get(parsedNode.id);
            if (!prev) return parsedNode;
            return {
              ...parsedNode,
              data: {
                ...parsedNode.data,
                icon: prev.data?.icon,
                color: prev.data?.color,
              },
            };
          });
          setNodes(mergedNodes);
          setEdges(parsed.edges);
          setParseError(null);
        } else {
          setParseError('Unable to extract valid nodes or edges from Mermaid text.');
        }
      } catch (err: unknown) {
        setParseError((err as Error).message || 'Syntax error in Mermaid text.');
      }

      requestAnimationFrame(() => {
        syncSource.current = 'canvas';
      });
    },
    [nodes, setNodes, setEdges]
  );

  const handleAddShape = useCallback(
    (
      shape: NodeShape,
      label: string,
      shapeDiagramType?: DiagramType,
      icon?: NodeIconId
    ) => {
      const id = `node_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const currentCount = useGraphStore.getState().nodes.length;
      const offset = (currentCount % 6) * 35;
      const rawX = 240 + offset;
      const rawY = 140 + offset;
      const newNode: CustomNode = {
        id,
        type: shape,
        position: snapToGrid
          ? {
              x: Math.round(rawX / 16) * 16,
              y: Math.round(rawY / 16) * 16,
            }
          : {
              x: rawX,
              y: rawY,
            },
        data: {
          label: icon ? label : `${label} ${currentCount + 1}`,
          shape,
          diagramType: shapeDiagramType || diagramType || 'flowchart',
          icon,
        },
      };
      addNode(newNode);
    },
    [addNode, diagramType, snapToGrid]
  );

  const handleAutoLayout = useCallback(() => {
    const arranged = applyDagreLayout(nodes, edges, 'TB');
    setNodes(arranged);
  }, [nodes, edges, setNodes]);

  const handleFitView = useCallback(() => {
    fitViewRef.current?.();
  }, []);

  // Resize handler for CodePanel
  const handleCodeResizeStart = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startWidth = codePanelWidth;

      const onMouseMove = (moveEvent: MouseEvent) => {
        const deltaX = startX - moveEvent.clientX; // dragging left increases width
        const newWidth = Math.min(Math.max(startWidth + deltaX, 260), 750);
        setCodePanelWidth(newWidth);
      };

      const onMouseUp = () => {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };

      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    },
    [codePanelWidth]
  );

  // Resize handler for PreviewPanel (vertical drag upward increases height)
  const handlePreviewResizeStart = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      setIsPreviewMaximized(false);
      const startY = e.clientY;
      const startHeight = previewHeight;

      const onMouseMove = (moveEvent: MouseEvent) => {
        const deltaY = startY - moveEvent.clientY; // dragging up increases height
        const maxHeight = typeof window !== 'undefined' ? window.innerHeight - 140 : 700;
        const newHeight = Math.min(Math.max(startHeight + deltaY, 100), maxHeight);
        setPreviewHeight(newHeight);
      };

      const onMouseUp = () => {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };

      document.body.style.cursor = 'row-resize';
      document.body.style.userSelect = 'none';
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    },
    [previewHeight]
  );

  const handleAddQuickNode = useCallback(() => {
    handleAddShape('rect', 'Process Step', 'flowchart');
  }, [handleAddShape]);

  // Global keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const activeEl = document.activeElement as HTMLElement | null;
      const isInputActive =
        activeEl?.tagName === 'INPUT' ||
        activeEl?.tagName === 'TEXTAREA' ||
        activeEl?.isContentEditable;

      if (e.key === '?' && !isInputActive) {
        e.preventDefault();
        setShortcutsModalOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        setShortcutsModalOpen(false);
        setExportModalOpen(false);
        setShareModalOpen(false);
        setTemplatesModalOpen(false);
        setPopoverTab(null);
        setActiveTool('select');
        return;
      }

      if (isInputActive) return;

      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedNodeId) {
          removeNode(selectedNodeId);
        } else if (selectedEdgeId) {
          removeEdge(selectedEdgeId);
        }
      } else if (mod && key === 'z') {
        e.preventDefault();
        const temporalState = useGraphStore.temporal.getState();
        if (e.shiftKey) {
          temporalState.redo();
        } else {
          temporalState.undo();
        }
      } else if (mod && key === 'y') {
        e.preventDefault();
        useGraphStore.temporal.getState().redo();
      } else if (mod && key === 'd' && selectedNodeId) {
        e.preventDefault();
        const targetNode = nodes.find((n) => n.id === selectedNodeId);
        if (targetNode) {
          const newId = `node_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
          addNode({
            ...targetNode,
            id: newId,
            position: {
              x: targetNode.position.x + 30,
              y: targetNode.position.y + 30,
            },
            data: {
              ...targetNode.data,
              label: `${targetNode.data.label} (Copy)`,
            },
          });
        }
      } else if (mod && key === 'j') {
        e.preventDefault();
        setTemplatesModalOpen((prev) => !prev);
      } else if (!mod && !e.altKey) {
        if (e.key === '/') {
          e.preventDefault();
          setPopoverTab((prev) => (prev === 'shapes' ? null : 'shapes'));
        } else if (key === 'v') {
          setActiveTool('select');
          setPopoverTab(null);
        } else if (key === 'r') {
          setActiveTool('select');
          handleAddShape('rect', 'Process Step', 'flowchart');
        } else if (key === 'o') {
          setActiveTool('select');
          handleAddShape('round', 'Operation', 'flowchart');
        } else if (key === 'd') {
          setActiveTool('select');
          handleAddShape('diamond', 'Is Valid?', 'flowchart');
        } else if (key === 'a') {
          setActiveTool((prev) => (prev === 'connect' ? 'select' : 'connect'));
        } else if (key === 't') {
          setActiveTool('select');
          if (diagramType === 'sequence') {
            handleAddShape('note', 'Note: auth check', 'sequence');
          } else if (diagramType === 'er') {
            handleAddShape('entity', 'CUSTOMER', 'er');
          } else if (diagramType === 'classDiagram') {
            handleAddShape('class', 'DiagramEngine', 'classDiagram');
          } else {
            handleAddShape('stadium', 'Start / End', 'flowchart');
          }
        } else if (key === 'i') {
          setPopoverTab((prev) => (prev === 'elements' ? null : 'elements'));
        } else if (key === 'f') {
          e.preventDefault();
          handleFitView();
        } else if (key === 'c') {
          setIsCodeOpen((prev) => !prev);
        } else if (key === 'g') {
          setSnapToGrid((prev) => !prev);
        } else if (key === 'l') {
          handleAutoLayout();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    selectedNodeId,
    selectedEdgeId,
    removeNode,
    removeEdge,
    nodes,
    addNode,
    diagramType,
    handleAddShape,
    handleAutoLayout,
    handleFitView,
  ]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      <Topbar
        snapToGrid={snapToGrid}
        onToggleSnapToGrid={() => setSnapToGrid(!snapToGrid)}
        onOpenShareModal={() => setShareModalOpen(true)}
        onOpenExportModal={() => setExportModalOpen(true)}
        onOpenShortcutsModal={() => setShortcutsModalOpen(true)}
        isCodeOpen={isCodeOpen}
        onToggleCode={() => setIsCodeOpen(!isCodeOpen)}
        isPreviewOpen={isPreviewOpen}
        onTogglePreview={() => setIsPreviewOpen(!isPreviewOpen)}
      />

      <div className="flex flex-1 w-full h-[calc(100vh-3.5rem)] overflow-hidden">
        {/* Center: Canvas + Floating Rail + Bottom Preview Drawer */}
        <div className="flex-1 flex flex-col h-full relative overflow-hidden">
          <main className="flex-1 h-full relative overflow-hidden">
            <Sidebar
              activeTool={activeTool}
              onSelectTool={setActiveTool}
              onAddShape={handleAddShape}
              onAutoLayout={handleAutoLayout}
              onFitView={handleFitView}
              onOpenTemplates={() => setTemplatesModalOpen(true)}
              onToggleCode={() => setIsCodeOpen((prev) => !prev)}
              isCodeOpen={isCodeOpen}
              popoverTab={popoverTab}
              onChangePopoverTab={setPopoverTab}
            />

            <ReactFlowProvider>
              <CanvasShell
                snapToGrid={snapToGrid}
                activeTool={activeTool}
                onSelectTool={setActiveTool}
                onFitViewReady={(fn) => {
                  fitViewRef.current = fn;
                }}
                onAddQuickNode={handleAddQuickNode}
                onOpenTemplates={() => setTemplatesModalOpen(true)}
              />
            </ReactFlowProvider>
          </main>

          {/* Bottom: Official Mermaid SVG Preview Drawer */}
          {isPreviewOpen && (
            <PreviewPanel
              code={mermaidCode}
              isOpen={isPreviewOpen}
              onToggle={() => setIsPreviewOpen(false)}
              onParseError={(err) => setParseError(err)}
              height={previewHeight}
              onResizeStart={handlePreviewResizeStart}
              isMaximized={isPreviewMaximized}
              onToggleMaximize={() => setIsPreviewMaximized((prev) => !prev)}
            />
          )}
        </div>

        {/* Resizable Divider: Center <-> CodePanel */}
        {isCodeOpen && (
          <div
            onMouseDown={handleCodeResizeStart}
            onDoubleClick={() => setCodePanelWidth(380)}
            className="w-1.5 hover:w-2 bg-[var(--border)]/70 hover:bg-[var(--accent)] active:bg-[var(--accent)] cursor-col-resize transition-all select-none z-20 flex items-center justify-center group shrink-0"
            title="Drag to resize Code Editor width • Double-click to reset"
          >
            <div className="w-0.5 h-6 rounded-full bg-[var(--text-muted)] group-hover:bg-white group-active:bg-white transition-colors" />
          </div>
        )}

        {/* Right: Live Mermaid Code Editor Drawer */}
        <CodePanel
          code={mermaidCode}
          onChange={handleCodeChange}
          isOpen={isCodeOpen}
          onToggle={() => setIsCodeOpen(false)}
          parseError={parseError}
          width={codePanelWidth}
        />
      </div>

      {/* Modals & Dialogs */}
      <TemplatesModal
        isOpen={templatesModalOpen}
        onClose={() => setTemplatesModalOpen(false)}
      />

      <ShortcutsModal
        isOpen={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
      />

      <ExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
      />

      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
      />
    </div>
  );
}
