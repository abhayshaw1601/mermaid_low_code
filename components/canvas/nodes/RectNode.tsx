'use client';

import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { NodeIcon } from './NodeIcon';
import type { NodeData } from '@/types/graph';

export function RectNode(props: NodeProps) {
  const data = props.data as unknown as NodeData;
  return (
    <BaseNode
      {...props}
      data={data}
      className="rounded-md border border-[var(--border)] shadow-md hover:border-[var(--accent)]"
    >
      <div className="px-3.5 py-2.5 flex items-center justify-center gap-2.5 text-xs font-medium text-[var(--text)] select-none">
        {data?.icon && (
          <span className="w-7 h-7 rounded-md bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--text)] shrink-0">
            <NodeIcon icon={data.icon} size={16} />
          </span>
        )}
        <span className={data?.icon ? 'text-left' : 'text-center'}>
          {data?.label || 'Process'}
        </span>
      </div>
    </BaseNode>
  );
}
