'use client';

import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { NodeData } from '@/types/graph';

export function RectNode(props: NodeProps) {
  return (
    <BaseNode
      {...props}
      data={props.data as unknown as NodeData}
      className="rounded-md border border-[var(--border)] shadow-md hover:border-[var(--accent)]"
    >
      <div className="px-4 py-2.5 text-center text-xs font-medium text-[var(--text)] select-none">
        {(props.data as unknown as NodeData)?.label || 'Process'}
      </div>
    </BaseNode>
  );
}
