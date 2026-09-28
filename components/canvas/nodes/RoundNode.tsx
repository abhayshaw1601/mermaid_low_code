'use client';

import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { NodeData } from '@/types/graph';

export function RoundNode(props: NodeProps) {
  const data = props.data as unknown as NodeData;
  return (
    <BaseNode
      {...props}
      data={data}
      className="rounded-xl border border-[var(--border)] shadow-md hover:border-[var(--accent)]"
    >
      <div className="px-5 py-2.5 text-center text-xs font-medium text-[var(--text)] select-none">
        {data.label || 'Operation'}
      </div>
    </BaseNode>
  );
}
