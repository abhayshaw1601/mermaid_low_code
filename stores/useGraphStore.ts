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

// Sample starter nodes so Phase 1 canvas is immediately interactive and visible
const INITIAL_NODES: CustomNode[] = [
  {
    id: 'start',
    type: 'default',
    position: { x: 260, y: 100 },
    data: { label: 'Start (Stadium)', shape: 'stadium', diagramType: 'flowchart' },
  },
  {
    id: 'process1',
    type: 'default',
    position: { x: 260, y: 220 },
    data: { label: 'Fetch & Validate Data', shape: 'rect', diagramType: 'flowchart' },
  },
  {
    id: 'decision',
    type: 'default',
    position: { x: 260, y: 340 },
    data: { label: 'Is Valid Input?', shape: 'diamond', diagramType: 'flowchart' },
  },
  {
    id: 'end',
    type: 'default',
    position: { x: 260, y: 480 },
    data: { label: 'Render Canvas Output', shape: 'round', diagramType: 'flowchart' },
  },
];

const INITIAL_EDGES: CustomEdge[] = [
  {
    id: 'e-start-process',
    source: 'start',
    target: 'process1',
    animated: true,
    data: { style: 'solid', arrowType: 'arrow' },
  },
  {
    id: 'e-process-decision',
    source: 'process1',
    target: 'decision',
    data: { style: 'solid', arrowType: 'arrow' },
  },
  {
    id: 'e-decision-end',
    source: 'decision',
    target: 'end',
    label: 'yes',
    data: { style: 'solid', arrowType: 'arrow', label: 'yes' },
  },
];

export interface GraphState {
  nodes: CustomNode[];
  edges: CustomEdge[];
  diagramType: DiagramType;
  selectedNodeId: string | null;

  setNodes: (nodes: CustomNode[]) => void;
  setEdges: (edges: CustomEdge[]) => void;
  setDiagramType: (diagramType: DiagramType) => void;
  setSelectedNodeId: (id: string | null) => void;

  onNodesChange: OnNodesChange<CustomNode>;
  onEdgesChange: OnEdgesChange<CustomEdge>;
  onConnect: OnConnect;

  addNode: (node: CustomNode) => void;
  updateNodeData: (id: string, data: Partial<NodeData>) => void;
  removeNode: (id: string) => void;
  resetGraph: () => void;
}

export const useGraphStore = create<GraphState>()(
  temporal(
    (set, get) => ({
      nodes: INITIAL_NODES,
      edges: INITIAL_EDGES,
      diagramType: 'flowchart',
      selectedNodeId: null,

      setNodes: (nodes) => set({ nodes }),
      setEdges: (edges) => set({ edges }),
      setDiagramType: (diagramType) => set({ diagramType }),
      setSelectedNodeId: (id) => set({ selectedNodeId: id }),

      onNodesChange: (changes) => {
        set({
          nodes: applyNodeChanges(changes, get().nodes),
        });
      },

      onEdgesChange: (changes) => {
        set({
          edges: applyEdgeChanges(changes, get().edges),
        });
      },

      onConnect: (connection: Connection) => {
        set({
          edges: addEdge(
            {
              ...connection,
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

      resetGraph: () => {
        set({
          nodes: [],
          edges: [],
          selectedNodeId: null,
        });
      },
    }),
    {
      limit: 100,
    }
  )
);
