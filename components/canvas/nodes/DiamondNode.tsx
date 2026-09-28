'use client';

import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { NodeData } from '@/types/graph';

export function DiamondNode(props: NodeProps) {
  const data = props.data as unknown as NodeData;
  return (
    <BaseNode
      {...props}
      data={data}
      className="w-36 h-24 flex items-center justify-center relative !bg-transparent"
    >
      {/* SVG Diamond Background */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-md"
        viewBox="0 0 144 96"
        fill="none"
      >
        <polygon
          points="72,4 140,48 72,92 4,48"
          fill="var(--surface)"
          stroke={props.selected ? 'var(--accent)' : 'var(--border)'}
          strokeWidth={props.selected ? '2' : '1.5'}
          className="transition-colors"
        />
      </svg>

      {/* Centered label */}
      <div className="relative z-10 px-4 text-center text-xs font-semibold text-[var(--text)] select-none max-w-[100px] leading-tight break-words">
        {data.label || 'Decision?'}
      </div>
    </BaseNode>
  );
}
