'use client';

import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { NodeIcon } from './NodeIcon';
import type { NodeData } from '@/types/graph';

export function StadiumNode(props: NodeProps) {
  const data = props.data as unknown as NodeData;
  return (
    <BaseNode
      {...props}
      data={data}
      className="rounded-full border border-[var(--border)] shadow-md hover:border-[var(--accent)] px-2"
    >
      <div className="px-4 py-2 flex items-center justify-center gap-2 text-center text-xs font-semibold tracking-wide text-[var(--text)] select-none">
        {data?.icon && (
          <span className="text-[var(--text)] shrink-0">
            <NodeIcon icon={data.icon} size={15} />
          </span>
        )}
        <span>{data?.label || 'Start / End'}</span>
      </div>
    </BaseNode>
  );
}
