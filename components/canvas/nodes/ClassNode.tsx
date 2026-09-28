'use client';

import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { Code } from '@phosphor-icons/react';
import type { NodeData } from '@/types/graph';

export function ClassNode(props: NodeProps) {
  const data = props.data as unknown as NodeData;
  return (
    <BaseNode
      {...props}
      data={data}
      className="rounded-md border border-[var(--border)] shadow-lg hover:border-[var(--accent)] overflow-hidden min-w-[160px]"
    >
      <div className="bg-[var(--surface-subtle)] border-b border-[var(--border)] px-3 py-1.5 flex items-center justify-between text-xs font-semibold text-[var(--text)]">
        <span className="font-mono">{data.label || 'ClassName'}</span>
        <Code size={13} className="text-[var(--accent)]" weight="bold" />
      </div>
      <div className="p-2 border-b border-[var(--border)] font-mono text-[10px] text-[var(--text-muted)] space-y-0.5">
        <div>+ String title</div>
        <div>- Boolean active</div>
      </div>
      <div className="p-2 font-mono text-[10px] text-[var(--text-muted)] space-y-0.5">
        <div>+ execute(): void</div>
      </div>
    </BaseNode>
  );
}
