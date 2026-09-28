'use client';

import React, { useEffect } from 'react';
import { WarningCircle, ArrowCounterClockwise, Trash } from '@phosphor-icons/react';
import { useGraphStore } from '@/stores/useGraphStore';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { resetGraph } = useGraphStore();

  useEffect(() => {
    console.error('Unhandled application error:', error);
  }, [error]);

  const handleResetCanvas = () => {
    resetGraph();
    reset();
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center p-6 bg-[var(--bg)] text-[var(--text)] select-none">
      <div className="w-full max-w-md p-6 rounded-2xl border border-red-500/30 bg-[var(--surface)] shadow-2xl text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 mx-auto flex items-center justify-center">
          <WarningCircle size={28} weight="duotone" />
        </div>

        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[var(--text)]">
            Something went wrong
          </h2>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            {error.message || 'An unexpected rendering error occurred on the canvas.'}
          </p>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            onClick={() => reset()}
            className="flex-1 py-2 px-3 rounded-lg bg-[var(--accent)] text-[var(--bg)] font-semibold text-xs hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowCounterClockwise size={15} weight="bold" />
            <span>Try Again</span>
          </button>

          <button
            onClick={handleResetCanvas}
            className="py-2 px-3 rounded-lg border border-[var(--border)] hover:border-red-500/50 hover:text-red-400 text-xs text-[var(--text-muted)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Trash size={15} />
            <span>Reset Canvas</span>
          </button>
        </div>
      </div>
    </div>
  );
}
