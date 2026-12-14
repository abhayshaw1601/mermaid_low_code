'use client';

import React from 'react';
import { Moon, Sun } from '@phosphor-icons/react';
import { useThemeStore } from '@/stores/useThemeStore';

export function ThemeSwitcher() {
  const { theme, setTheme } = useThemeStore();

  return (
    <div
      role="group"
      aria-label="Theme Mode"
      className="flex items-center gap-0.5 p-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)]"
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-pressed={theme === 'light'}
        title="Light theme"
        className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
          theme === 'light'
            ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs border border-[var(--border)]'
            : 'text-[var(--text-muted)] hover:text-[var(--text)] border border-transparent'
        }`}
      >
        <Sun size={14} weight={theme === 'light' ? 'fill' : 'regular'} />
        <span className="hidden sm:inline">Light</span>
      </button>

      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-pressed={theme === 'dark'}
        title="Dark theme"
        className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
          theme === 'dark'
            ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs border border-[var(--border)]'
            : 'text-[var(--text-muted)] hover:text-[var(--text)] border border-transparent'
        }`}
      >
        <Moon size={14} weight={theme === 'dark' ? 'fill' : 'regular'} />
        <span className="hidden sm:inline">Dark</span>
      </button>
    </div>
  );
}
