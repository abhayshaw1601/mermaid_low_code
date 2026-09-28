'use client';

import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { User } from '@phosphor-icons/react';
import type { NodeData } from '@/types/graph';

export function ActorNode(props: NodeProps) {
  const data = props.data as unknown as NodeData;
  return (
    <BaseNode
      {...props}
      data={data}
      className="rounded-lg border border-[var(--border)] shadow-md hover:border-[var(--accent)] overflow-hidden"
    >
      <div className="flex flex-col items-center p-3 gap-1.5 min-w-[120px]">
        <div className="w-8 h-8 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)]">
          <User size={18} weight="bold" />
        </div>
        <div className="text-center text-xs font-semibold text-[var(--text)]">
          {data.label || 'Actor'}
        </div>
        <span className="text-[10px] font-mono text-[var(--text-muted)]">
          participant
        </span>
      </div>
    </BaseNode>
  );
}
