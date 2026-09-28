import type { NodeShape, DiagramType } from '@/types/graph';

export interface NodeTypeDef {
  shape: NodeShape;
  label: string;
  defaultLabel: string;
  diagramType: DiagramType;
  mermaidToken: string;
  description: string;
}

export const NODE_TYPES: NodeTypeDef[] = [
  // Flowchart
  {
    shape: 'rect',
    label: 'Rectangle',
    defaultLabel: 'Process Step',
    diagramType: 'flowchart',
    mermaidToken: '[label]',
    description: 'Standard process or action block',
  },
  {
    shape: 'diamond',
    label: 'Decision',
    defaultLabel: 'Is Valid?',
    diagramType: 'flowchart',
    mermaidToken: '{label}',
    description: 'Branching logic or conditional checkpoint',
  },
  {
    shape: 'round',
    label: 'Rounded',
    defaultLabel: 'Operation',
    diagramType: 'flowchart',
    mermaidToken: '(label)',
    description: 'Secondary process or rounded box',
  },
  {
    shape: 'stadium',
    label: 'Stadium',
    defaultLabel: 'Start / End',
    diagramType: 'flowchart',
    mermaidToken: '([label])',
    description: 'Terminal node indicating start or end',
  },

  // Sequence
  {
    shape: 'actor',
    label: 'Actor / Participant',
    defaultLabel: 'User Client',
    diagramType: 'sequence',
    mermaidToken: 'participant label',
    description: 'Actor or service participant',
  },
  {
    shape: 'note',
    label: 'Sequence Note',
    defaultLabel: 'Note: auth check',
    diagramType: 'sequence',
    mermaidToken: 'Note over label',
    description: 'Annotated note or message detail',
  },

  // ER Diagram
  {
    shape: 'entity',
    label: 'ER Entity',
    defaultLabel: 'CUSTOMER',
    diagramType: 'er',
    mermaidToken: 'label { }',
    description: 'Data model table or entity',
  },

  // Class Diagram
  {
    shape: 'class',
    label: 'Class',
    defaultLabel: 'DiagramEngine',
    diagramType: 'classDiagram',
    mermaidToken: 'class label',
    description: 'OOP class with attributes & methods',
  },
];
