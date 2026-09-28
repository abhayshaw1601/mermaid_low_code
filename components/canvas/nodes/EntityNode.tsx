'use client';

import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { Database } from '@phosphor-icons/react';
import type { NodeData } from '@/types/graph';

export function EntityNode(props: NodeProps) {
  const data = props.data as unknown as NodeData;
  return (
    <BaseNode
      {...props}
      data={data}
      className="rounded-md border border-[var(--border)] shadow-lg hover:border-[var(--accent)] overflow-hidden min-w-[150px]"
    >
      <div className="bg-[var(--surface-subtle)] border-b border-[var(--border)] px-3 py-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
        <Database size={13} weight="bold" />
        <span className="font-mono">{data.label || 'ENTITY'}</span>
      </div>
      <div className="p-2 space-y-1 font-mono text-[11px] text-[var(--text-muted)] bg-[var(--surface)]">
        <div className="flex items-center justify-between">
          <span className="text-[var(--text)]">id</span>
          <span className="text-[10px] text-[var(--accent)] font-semibold">PK int</span>
        </div>
        <div className="flex items-center justify-between">
          <span>name</span>
          <span className="text-[10px]">string</span>
        </div>
        <div className="flex items-center justify-between">
          <span>created_at</span>
          <span className="text-[10px]">timestamp</span>
        </div>
      </div>
    </BaseNode>
  );
}
