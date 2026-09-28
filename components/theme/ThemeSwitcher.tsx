'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check, Sparkle, CaretDown, Sliders } from '@phosphor-icons/react';
import { useThemeStore } from '@/stores/useThemeStore';
import { THEMES } from '@/lib/themes';
import type { ThemeName } from '@/types/graph';

interface ThemeSwitcherProps {
  onOpenCustomModal: () => void;
}

export function ThemeSwitcher({ onOpenCustomModal }: ThemeSwitcherProps) {
  const { theme, setTheme, customTokens } = useThemeStore();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeAccent =
    theme === 'custom'
      ? customTokens.accent
      : THEMES[theme as keyof typeof THEMES]?.accent || 'var(--accent)';

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:bg-[var(--border)] text-xs font-medium text-[var(--text)] transition-colors shadow-sm"
      >
        <Palette size={15} className="text-[var(--accent)]" weight="bold" />
        <span className="capitalize">{theme.replace('-', ' ')}</span>
        <div
          className="w-2.5 h-2.5 rounded-full border border-white/20 shadow-xs"
          style={{ backgroundColor: activeAccent }}
        />
        <CaretDown size={12} className="text-[var(--text-muted)]" />
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-72 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--border)]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Color Themes (7 Presets)
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--accent)] border border-[var(--border)]">
              CSS Tokens
            </span>
          </div>

          {/* Grid of Theme Cards */}
          <div className="grid grid-cols-1 gap-1.5 max-h-64 overflow-y-auto pr-1">
            {Object.values(THEMES).map((t) => {
              const isSelected = theme === t.name;
              return (
                <button
                  key={t.name}
                  onClick={() => {
                    setTheme(t.name as ThemeName);
                    setIsOpen(false);
                  }}
                  className={`flex items-center justify-between p-2 rounded-lg text-xs text-left transition-all border ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--surface-subtle)] text-[var(--accent)] font-medium shadow-sm'
                      : 'border-transparent hover:border-[var(--border)] hover:bg-[var(--surface-subtle)] text-[var(--text)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {/* Triple Color Swatch pill */}
                    <div
                      className="flex items-center h-4 rounded-full overflow-hidden border border-black/30 shrink-0 shadow-xs"
                      style={{ width: '32px' }}
                    >
                      <div className="w-1/3 h-full" style={{ backgroundColor: t.bg }} />
                      <div className="w-1/3 h-full" style={{ backgroundColor: t.surface }} />
                      <div className="w-1/3 h-full" style={{ backgroundColor: t.accent }} />
                    </div>
                    <span>{t.label}</span>
                  </div>

                  {isSelected && <Check size={14} weight="bold" className="text-[var(--accent)]" />}
                </button>
              );
            })}
          </div>

          <div className="h-px bg-[var(--border)] my-2.5" />

          {/* Custom Theme Trigger */}
          <button
            onClick={() => {
              onOpenCustomModal();
              setIsOpen(false);
            }}
            className={`w-full flex items-center justify-between p-2 rounded-lg text-xs transition-all border ${
              theme === 'custom'
                ? 'border-[var(--accent)] bg-[var(--surface-subtle)] text-[var(--accent)] font-semibold shadow-sm'
                : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] text-[var(--text)]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Sliders size={15} className="text-[var(--accent)]" />
              <span>Customize Colors...</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-[var(--accent)] font-mono">Custom</span>
              {theme === 'custom' && <Check size={14} weight="bold" />}
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
