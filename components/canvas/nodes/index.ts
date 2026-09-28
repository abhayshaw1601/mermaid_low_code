import type { NodeTypes } from '@xyflow/react';
import { RectNode } from './RectNode';
import { DiamondNode } from './DiamondNode';
import { RoundNode } from './RoundNode';
import { StadiumNode } from './StadiumNode';
import { ActorNode } from './ActorNode';
import { NoteNode } from './NoteNode';
import { EntityNode } from './EntityNode';
import { ClassNode } from './ClassNode';

export const nodeTypes: NodeTypes = {
  rect: RectNode,
  diamond: DiamondNode,
  round: RoundNode,
  stadium: StadiumNode,
  actor: ActorNode,
  note: NoteNode,
  entity: EntityNode,
  class: ClassNode,
  // Default fallback
  default: RectNode,
};
