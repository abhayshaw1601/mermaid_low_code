import type { Node, Edge } from '@xyflow/react';

export type DiagramType = 'flowchart' | 'sequence' | 'er' | 'classDiagram';

export type NodeShape =
  | 'rect' | 'diamond' | 'round' | 'stadium'       // flowchart
  | 'actor' | 'note'                                 // sequence
  | 'entity'                                         // er
  | 'class';                                         // classDiagram

export type NodeIconId =
  | 'kafka'
  | 'redis'
  | 'server'
  | 'client'
  | 'mobile'
  | 'browser'
  | 'database'
  | 'gateway'
  | 'loadbalancer'
  | 'queue'
  | 'cloud'
  | 'worker'
  | 'auth'
  | 'container'
  | 'cdn'
  | 'storage'
  | 'webhook'
  | 'monitor'
  | 'ai'
  | 'kubernetes'
  | 'microservice'
  | 'api'
  | 'search'
  | 'analytics'
  | 'logs'
  | 'scheduler'
  | 'cicd'
  | 'firewall'
  | 'secrets'
  | 'email'
  | 'notification'
  | 'payment';

export interface NodeData {
  label: string;
  shape: NodeShape;
  diagramType: DiagramType;
  icon?: NodeIconId;
  color?: string;
  isEditing?: boolean;
  [key: string]: unknown;
}

export interface EdgeData {
  style: 'solid' | 'dashed' | 'dotted';
  arrowType: 'arrow' | 'none' | 'circle' | 'diamond';
  label?: string;
  [key: string]: unknown;
}

export type CustomNode = Node<NodeData>;
export type CustomEdge = Edge<EdgeData>;

export interface ThemeTokens {
  name: string;
  label: string;
  bg: string;
  surface: string;
  surfaceSubtle: string;
  accent: string;
  accentSecondary: string;
  text: string;
  textMuted: string;
  border: string;
  edge: string;
}

export type ThemeName = 'dark' | 'light';
