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
      className="rounded-xl border border-[var(--border)] shadow-lg hover:border-[var(--editor-accent)] overflow-hidden min-w-[160px]"
    >
      <div className="bg-[var(--editor-accent-solid)] px-3 py-1.5 flex items-center gap-1.5 text-xs font-semibold text-white">
        <Database size={13} weight="bold" />
        <span className="font-mono tracking-wide">{data.label || 'ENTITY'}</span>
      </div>
      <div className="p-2.5 space-y-1.5 font-mono text-[11px] text-[var(--text-muted)] bg-[var(--surface)]">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[var(--text)] font-medium">id</span>
          <span className="flex items-center gap-1 text-[10px]">
            <span>int</span>
            <span className="px-1 rounded bg-[var(--editor-accent-soft)] text-[var(--editor-accent)] font-bold">
              PK
            </span>
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span>name</span>
          <span className="text-[10px]">string</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span>created_at</span>
          <span className="text-[10px]">timestamp</span>
        </div>
      </div>
    </BaseNode>
  );
}
