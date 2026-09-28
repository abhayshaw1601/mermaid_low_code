'use client';

import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { Note } from '@phosphor-icons/react';
import type { NodeData } from '@/types/graph';

export function NoteNode(props: NodeProps) {
  const data = props.data as unknown as NodeData;
  return (
    <BaseNode
      {...props}
      data={data}
      className="rounded-md border border-[var(--border)] border-l-4 border-l-[var(--accent)] shadow-md hover:border-[var(--accent)] bg-[var(--surface-subtle)]"
    >
      <div className="p-2.5 max-w-[160px]">
        <div className="flex items-center gap-1.5 text-[10px] text-[var(--accent)] font-semibold uppercase tracking-wider mb-1">
          <Note size={12} weight="bold" />
          <span>Note</span>
        </div>
        <div className="text-xs text-[var(--text)] italic leading-snug">
          {data.label || 'Note annotation'}
        </div>
      </div>
    </BaseNode>
  );
}
