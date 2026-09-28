'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkle,
  Copy,
  DownloadSimple,
  UploadSimple,
  Check,
  ArrowCounterClockwise,
  Palette,
} from '@phosphor-icons/react';
import { useThemeStore } from '@/stores/useThemeStore';
import { THEMES } from '@/lib/themes';
import type { ThemeTokens, ThemeName } from '@/types/graph';

interface CustomThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CustomThemeModal({ isOpen, onClose }: CustomThemeModalProps) {
  const { customTokens, setCustomTokens, setTheme, theme } = useThemeStore();
  const [localTokens, setLocalTokens] = useState<ThemeTokens>(customTokens);
  const [copied, setCopied] = useState(false);
  const [importJsonOpen, setImportJsonOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setLocalTokens(customTokens);
    }
  }, [isOpen, customTokens]);

  if (!isOpen) return null;

  const handleColorChange = (key: keyof ThemeTokens, value: string) => {
    const updated = { ...localTokens, [key]: value };
    setLocalTokens(updated);
    // Live apply to preview and document if custom theme is active
    setCustomTokens(updated);
    if (theme !== 'custom') {
      setTheme('custom');
    }
  };

  const handleLoadPreset = (presetName: Exclude<ThemeName, 'custom'>) => {
    const preset = THEMES[presetName];
    if (preset) {
      const cloned: ThemeTokens = {
        ...preset,
        name: 'custom',
        label: `Custom (${preset.label})`,
      };
      setLocalTokens(cloned);
      setCustomTokens(cloned);
      setTheme('custom');
    }
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(localTokens, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApplyImport = () => {
    setImportError(null);
    try {
      const parsed = JSON.parse(importJsonText);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('JSON must be an object.');
      }
      const requiredKeys: (keyof ThemeTokens)[] = [
        'bg',
        'surface',
        'accent',
        'text',
        'border',
        'edge',
      ];
      for (const k of requiredKeys) {
        if (!parsed[k]) {
          throw new Error(`Missing required color token: "${k}"`);
        }
      }

      const validated: ThemeTokens = {
        name: 'custom',
        label: parsed.label || 'Custom Imported Theme',
        bg: parsed.bg,
        surface: parsed.surface,
        surfaceSubtle: parsed.surfaceSubtle || parsed.surface,
        accent: parsed.accent,
        accentSecondary: parsed.accentSecondary || parsed.accent,
        text: parsed.text,
        textMuted: parsed.textMuted || parsed.text,
        border: parsed.border,
        edge: parsed.edge,
      };

      setLocalTokens(validated);
      setCustomTokens(validated);
      setTheme('custom');
      setImportJsonOpen(false);
      setImportJsonText('');
    } catch (err: unknown) {
      setImportError((err as Error).message || 'Invalid JSON syntax');
    }
  };

  const colorFields: { key: keyof ThemeTokens; label: string; desc: string }[] = [
    { key: 'bg', label: 'Canvas Background', desc: 'Main canvas and application backdrop' },
    { key: 'surface', label: 'Panel & Node Surface', desc: 'Background color of nodes, panels, controls' },
    { key: 'surfaceSubtle', label: 'Subtle Surface', desc: 'Hover states, secondary cards, chips' },
    { key: 'accent', label: 'Primary Accent', desc: 'Highlights, active borders, handle dots' },
    { key: 'accentSecondary', label: 'Secondary Accent', desc: 'Status badges and active badges' },
    { key: 'text', label: 'Primary Text', desc: 'Node labels, headlines, primary copy' },
    { key: 'textMuted', label: 'Muted Text', desc: 'Subheadings, helper labels, timestamps' },
    { key: 'border', label: 'Border & Dividers', desc: 'Node outlines, panel dividers, grid dots' },
    { key: 'edge', label: 'Connectors & Edges', desc: 'Connecting arrow paths and graph lines' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)]">
              <Palette size={18} weight="bold" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
                Custom Theme Builder
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                  Live Sync
                </span>
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Tune colors with live canvas preview, export to JSON, or import custom palettes.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Left Column: Color Controls (3 cols) */}
          <div className="md:col-span-3 space-y-4">
            {/* Quick Preset Starter */}
            <div className="flex items-center justify-between p-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-xs">
              <span className="text-[var(--text-muted)] font-medium">
                Start from preset:
              </span>
              <select
                onChange={(e) => handleLoadPreset(e.target.value as Exclude<ThemeName, 'custom'>)}
                defaultValue=""
                className="bg-[var(--surface)] border border-[var(--border)] rounded px-2 py-1 text-xs text-[var(--text)] outline-none cursor-pointer"
              >
                <option value="" disabled>
                  Choose base theme...
                </option>
                {Object.values(THEMES).map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Color Inputs Grid */}
            <div className="space-y-2.5">
              {colorFields.map((field) => {
                const colorValue = (localTokens[field.key] as string) || '#000000';
                return (
                  <div
                    key={field.key}
                    className="flex items-center justify-between p-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)]/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0 pr-3">
                      <div className="text-xs font-medium text-[var(--text)]">
                        {field.label}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] truncate">
                        {field.desc}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Color Picker input */}
                      <input
                        type="color"
                        value={colorValue.length === 7 ? colorValue : '#22d3ee'}
                        onChange={(e) => handleColorChange(field.key, e.target.value)}
                        className="w-7 h-7 rounded border border-[var(--border)] cursor-pointer bg-transparent"
                      />

                      {/* Hex text input */}
                      <input
                        type="text"
                        value={colorValue}
                        onChange={(e) => handleColorChange(field.key, e.target.value)}
                        className="w-20 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)] focus:border-[var(--accent)] outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Live Miniature Preview & Actions (2 cols) */}
          <div className="md:col-span-2 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Live Theme Preview
            </div>

            {/* Mock Mini Canvas */}
            <div
              className="p-4 rounded-xl border flex flex-col items-center justify-center gap-3 relative overflow-hidden transition-colors"
              style={{
                backgroundColor: localTokens.bg,
                borderColor: localTokens.border,
              }}
            >
              {/* Background dots preview */}
              <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage: `radial-gradient(${localTokens.border} 1px, transparent 1px)`,
                  backgroundSize: '12px 12px',
                }}
              />

              {/* Start Node */}
              <div
                className="relative z-10 px-4 py-1.5 rounded-full border text-[11px] font-semibold tracking-wide transition-all shadow-md"
                style={{
                  backgroundColor: localTokens.surface,
                  borderColor: localTokens.accent,
                  color: localTokens.text,
                }}
              >
                ([ Start Step ])
              </div>

              {/* Connecting Line */}
              <div
                className="w-0.5 h-6 transition-colors"
                style={{ backgroundColor: localTokens.edge }}
              />

              {/* Decision Node */}
              <div
                className="relative z-10 px-3 py-2 rounded-md border text-[11px] font-medium transition-all shadow-md max-w-[140px] text-center"
                style={{
                  backgroundColor: localTokens.surfaceSubtle,
                  borderColor: localTokens.border,
                  color: localTokens.text,
                }}
              >
                <div style={{ color: localTokens.accentSecondary }} className="text-[10px] font-mono mb-0.5">
                  Checkpoint
                </div>
                <div>{"{ Valid User? }"}</div>
              </div>

              {/* Connecting Line */}
              <div
                className="w-0.5 h-6 transition-colors"
                style={{ backgroundColor: localTokens.edge }}
              />

              {/* Action Button mock */}
              <div
                className="relative z-10 px-4 py-1.5 rounded-md text-[11px] font-semibold transition-all shadow-md cursor-default"
                style={{
                  backgroundColor: localTokens.accent,
                  color: localTokens.bg,
                }}
              >
                Primary Action Button
              </div>
            </div>

            {/* Export & Import Tools */}
            <div className="p-3 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] space-y-2.5">
              <div className="text-xs font-medium text-[var(--text)]">
                Theme Management
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyJson}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] text-xs text-[var(--text)] transition-colors"
                >
                  {copied ? (
                    <>
                      <Check size={14} className="text-green-400" weight="bold" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Export JSON</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => setImportJsonOpen(!importJsonOpen)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] text-xs text-[var(--text)] transition-colors"
                >
                  <UploadSimple size={14} />
                  <span>Import JSON</span>
                </button>
              </div>

              {/* Import Drawer */}
              {importJsonOpen && (
                <div className="pt-2 border-t border-[var(--border)] space-y-2">
                  <textarea
                    rows={4}
                    placeholder="Paste Theme JSON here..."
                    value={importJsonText}
                    onChange={(e) => setImportJsonText(e.target.value)}
                    className="w-full text-xs font-mono p-2 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                  {importError && (
                    <div className="text-[10px] text-red-400 font-medium">
                      {importError}
                    </div>
                  )}
                  <button
                    onClick={handleApplyImport}
                    className="w-full py-1.5 rounded bg-[var(--accent)] text-[var(--bg)] font-semibold text-xs hover:opacity-90 transition-opacity"
                  >
                    Validate & Apply
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-[var(--border)] bg-[var(--surface-subtle)] flex items-center justify-between">
          <button
            onClick={() => handleLoadPreset('dark-tech')}
            className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text)] px-2.5 py-1.5 rounded transition-colors"
          >
            <ArrowCounterClockwise size={14} />
            <span>Reset to Dark Tech</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg border border-[var(--border)] hover:bg-[var(--surface)] text-xs text-[var(--text)] transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
