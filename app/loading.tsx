import React from 'react';

export default function Loading() {
  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[var(--bg)] select-none">
      {/* Topbar Skeleton */}
      <div className="h-14 border-b border-[var(--border)] bg-[var(--surface)] px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[var(--surface-subtle)] animate-pulse" />
          <div className="space-y-1.5">
            <div className="w-24 h-3.5 rounded bg-[var(--surface-subtle)] animate-pulse" />
            <div className="w-16 h-2.5 rounded bg-[var(--surface-subtle)] opacity-60 animate-pulse" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-28 h-8 rounded-lg bg-[var(--surface-subtle)] animate-pulse" />
          <div className="w-20 h-8 rounded-lg bg-[var(--surface-subtle)] animate-pulse" />
        </div>
      </div>

      {/* Main Body Skeleton */}
      <div className="flex-1 flex w-full overflow-hidden">
        {/* Left Palette Skeleton */}
        <div className="w-64 border-r border-[var(--border)] bg-[var(--surface)] p-3 space-y-3 shrink-0 hidden md:block">
          <div className="w-24 h-4 rounded bg-[var(--surface-subtle)] animate-pulse mb-4" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-12 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] animate-pulse"
            />
          ))}
        </div>

        {/* Center Canvas Skeleton */}
        <div className="flex-1 h-full relative p-6 flex flex-col items-center justify-center bg-[var(--bg)]">
          <div className="space-y-6 w-full max-w-md flex flex-col items-center opacity-40">
            <div className="w-40 h-10 rounded-full border border-[var(--border)] bg-[var(--surface)] animate-pulse" />
            <div className="w-0.5 h-10 bg-[var(--border)]" />
            <div className="w-48 h-14 rounded-xl border border-[var(--border)] bg-[var(--surface)] animate-pulse" />
            <div className="w-0.5 h-10 bg-[var(--border)]" />
            <div className="w-36 h-10 rounded-md border border-[var(--border)] bg-[var(--surface)] animate-pulse" />
          </div>
        </div>

        {/* Right Code Panel Skeleton */}
        <div className="w-80 border-l border-[var(--border)] bg-[var(--surface)] p-3 space-y-3 shrink-0 hidden lg:block">
          <div className="w-28 h-4 rounded bg-[var(--surface-subtle)] animate-pulse mb-4" />
          <div className="h-64 rounded-lg bg-[var(--surface-subtle)] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
