import { create } from 'zustand';
import { temporal } from 'zundo';
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type Connection,
} from '@xyflow/react';
import type { CustomNode, CustomEdge, DiagramType, NodeData, EdgeData } from '@/types/graph';

// Sample starter nodes using custom shape types
const INITIAL_NODES: CustomNode[] = [
  {
    id: 'start',
    type: 'stadium',
    position: { x: 260, y: 100 },
    data: { label: 'Start (Stadium)', shape: 'stadium', diagramType: 'flowchart' },
  },
  {
    id: 'process1',
    type: 'rect',
    position: { x: 260, y: 220 },
    data: { label: 'Fetch & Validate Data', shape: 'rect', diagramType: 'flowchart' },
  },
  {
    id: 'decision',
    type: 'diamond',
    position: { x: 248, y: 340 },
    data: { label: 'Is Valid Input?', shape: 'diamond', diagramType: 'flowchart' },
  },
  {
    id: 'finish',
    type: 'round',
    position: { x: 260, y: 490 },
    data: { label: 'Render Canvas Output', shape: 'round', diagramType: 'flowchart' },
  },
];

const INITIAL_EDGES: CustomEdge[] = [
  {
    id: 'e-start-process',
    source: 'start',
    target: 'process1',
    type: 'custom',
    animated: true,
    data: { style: 'solid', arrowType: 'arrow' },
  },
  {
    id: 'e-process-decision',
    source: 'process1',
    target: 'decision',
    type: 'custom',
    data: { style: 'solid', arrowType: 'arrow' },
  },
  {
    id: 'e-decision-end',
    source: 'decision',
    target: 'finish',
    type: 'custom',
    label: 'yes',
    data: { style: 'solid', arrowType: 'arrow', label: 'yes' },
  },
];

export interface GraphState {
  nodes: CustomNode[];
  edges: CustomEdge[];
  diagramType: DiagramType;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;

  setNodes: (nodes: CustomNode[]) => void;
  setEdges: (edges: CustomEdge[]) => void;
  setDiagramType: (diagramType: DiagramType) => void;
  setSelectedNodeId: (id: string | null) => void;
  setSelectedEdgeId: (id: string | null) => void;

  onNodesChange: OnNodesChange<CustomNode>;
  onEdgesChange: OnEdgesChange<CustomEdge>;
  onConnect: OnConnect;

  addNode: (node: CustomNode) => void;
  updateNodeData: (id: string, data: Partial<NodeData>) => void;
  removeNode: (id: string) => void;
  removeEdge: (id: string) => void;
  updateEdgeLabel: (id: string, label: string) => void;
  updateEdgeStyle: (id: string, style: 'solid' | 'dashed' | 'dotted') => void;
  resetGraph: () => void;
}

export const useGraphStore = create<GraphState>()(
  temporal(
    (set, get) => {
      let isDraggingNode = false;

      return {
        nodes: INITIAL_NODES,
        edges: INITIAL_EDGES,
        diagramType: 'flowchart',
        selectedNodeId: null,
        selectedEdgeId: null,

        setNodes: (nodes) => set({ nodes }),
        setEdges: (edges) => set({ edges }),
        setDiagramType: (diagramType) => set({ diagramType }),
        setSelectedNodeId: (id) =>
          set({ selectedNodeId: id, selectedEdgeId: id ? null : get().selectedEdgeId }),
        setSelectedEdgeId: (id) =>
          set({ selectedEdgeId: id, selectedNodeId: id ? null : get().selectedNodeId }),

        onNodesChange: (changes) => {
          const temporalApi = useGraphStore.temporal.getState();
          const hasDragStartOrMove = changes.some(
            (c) => c.type === 'position' && c.dragging === true
          );
          const hasDragEnd = changes.some(
            (c) => c.type === 'position' && c.dragging === false
          );
          const isUiOnly = changes.every(
            (c) => c.type === 'select' || c.type === 'dimensions'
          );

          if (hasDragStartOrMove) {
            if (!isDraggingNode) {
              isDraggingNode = true;
              set({ nodes: applyNodeChanges(changes, get().nodes) });
              temporalApi.pause();
            } else {
              set({ nodes: applyNodeChanges(changes, get().nodes) });
            }
            return;
          }

          if (hasDragEnd) {
            isDraggingNode = false;
            set({ nodes: applyNodeChanges(changes, get().nodes) });
            temporalApi.resume();
            return;
          }

          if (isUiOnly) {
            const wasTracking = temporalApi.isTracking;
            if (wasTracking) temporalApi.pause();
            set({ nodes: applyNodeChanges(changes, get().nodes) });
            if (wasTracking) temporalApi.resume();
            return;
          }

          set({
            nodes: applyNodeChanges(changes, get().nodes),
          });
        },

        onEdgesChange: (changes) => {
          const isUiOnly = changes.every((c) => c.type === 'select');
          if (isUiOnly) {
            const temporalApi = useGraphStore.temporal.getState();
            const wasTracking = temporalApi.isTracking;
            if (wasTracking) temporalApi.pause();
            set({ edges: applyEdgeChanges(changes, get().edges) });
            if (wasTracking) temporalApi.resume();
            return;
          }

          set({
            edges: applyEdgeChanges(changes, get().edges),
          });
        },

        onConnect: (connection: Connection) => {
          set({
            edges: addEdge(
              {
                ...connection,
                type: 'custom',
                animated: false,
                data: { style: 'solid', arrowType: 'arrow' },
              },
              get().edges
            ),
          });
        },

        addNode: (node) => {
          set({ nodes: [...get().nodes, node] });
        },

        updateNodeData: (id, partialData) => {
          set({
            nodes: get().nodes.map((node) => {
              if (node.id === id) {
                return {
                  ...node,
                  data: {
                    ...node.data,
                    ...partialData,
                  },
                };
              }
              return node;
            }),
          });
        },

        removeNode: (id) => {
          set({
            nodes: get().nodes.filter((node) => node.id !== id),
            edges: get().edges.filter(
              (edge) => edge.source !== id && edge.target !== id
            ),
            selectedNodeId: get().selectedNodeId === id ? null : get().selectedNodeId,
          });
        },

        removeEdge: (id) => {
          set({
            edges: get().edges.filter((e) => e.id !== id),
            selectedEdgeId: get().selectedEdgeId === id ? null : get().selectedEdgeId,
          });
        },

        updateEdgeLabel: (id, label) => {
          const trimmed = label.trim();
          set({
            edges: get().edges.map((e) => {
              if (e.id === id) {
                return {
                  ...e,
                  label: trimmed || undefined,
                  data: {
                    ...e.data,
                    style: e.data?.style || 'solid',
                    arrowType: e.data?.arrowType || 'arrow',
                    label: trimmed || undefined,
                  },
                };
              }
              return e;
            }),
          });
        },

        updateEdgeStyle: (id, style) => {
          set({
            edges: get().edges.map((e) => {
              if (e.id === id) {
                return {
                  ...e,
                  animated: style === 'dashed',
                  data: {
                    ...e.data,
                    arrowType: e.data?.arrowType || 'arrow',
                    style,
                  },
                };
              }
              return e;
            }),
          });
        },

        resetGraph: () => {
          set({
            nodes: [],
            edges: [],
            selectedNodeId: null,
            selectedEdgeId: null,
          });
        },
      };
    },
    {
      limit: 100,
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
        diagramType: state.diagramType,
      }),
      equality: (pastState, currentState) =>
        pastState.nodes === currentState.nodes &&
        pastState.edges === currentState.edges &&
        pastState.diagramType === currentState.diagramType,
    }
  )
);
