'use client';

import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { NodeData } from '@/types/graph';

export function StadiumNode(props: NodeProps) {
  const data = props.data as unknown as NodeData;
  return (
    <BaseNode
      {...props}
      data={data}
      className="rounded-full border border-[var(--border)] shadow-md hover:border-[var(--accent)] px-2"
    >
      <div className="px-5 py-2 text-center text-xs font-semibold tracking-wide text-[var(--text)] select-none">
        {data.label || 'Start / End'}
      </div>
    </BaseNode>
  );
}
