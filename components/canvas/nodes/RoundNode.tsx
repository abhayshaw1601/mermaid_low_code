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
      className="min-w-[104px] min-h-[104px] max-w-[144px] aspect-square rounded-full border border-[var(--border)] shadow-md hover:border-[var(--accent)] flex items-center justify-center p-3"
    >
      <div className="text-center text-xs font-medium text-[var(--text)] leading-tight break-words select-none">
        {data.label || 'Operation'}
      </div>
    </BaseNode>
  );
}
