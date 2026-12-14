'use client';

import React from 'react';
import { Moon, Sun } from '@phosphor-icons/react';
import { useThemeStore } from '@/stores/useThemeStore';

export function ThemeSwitcher() {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
      title={isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--editor-accent)] text-xs font-medium text-[var(--text)] transition-colors cursor-pointer"
    >
      {isDark ? <Moon size={15} weight="bold" /> : <Sun size={15} weight="bold" />}
      <span className="hidden sm:inline">{isDark ? 'Dark' : 'Light'}</span>
    </button>
  );
}
