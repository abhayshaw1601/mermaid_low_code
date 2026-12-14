import type { ThemeTokens, ThemeName } from '@/types/graph';

export const THEMES: Record<ThemeName, ThemeTokens> = {
  dark: {
    name: 'dark',
    label: 'Dark',
    bg: '#09090b',
    surface: '#111115',
    surfaceSubtle: '#18181f',
    accent: '#f4f4f5',
    accentSecondary: '#a1a1aa',
    text: '#f4f4f5',
    textMuted: '#71717a',
    border: '#27272a',
    edge: '#52525b',
  },
  light: {
    name: 'light',
    label: 'Light',
    bg: '#fafafa',
    surface: '#ffffff',
    surfaceSubtle: '#f4f4f5',
    accent: '#18181b',
    accentSecondary: '#52525b',
    text: '#09090b',
    textMuted: '#71717a',
    border: '#e4e4e7',
    edge: '#a1a1aa',
  },
};

export function normalizeThemeName(raw: unknown): ThemeName {
  if (raw === 'light' || raw === 'arctic' || raw === 'monochrome') {
    return 'light';
  }
  return 'dark';
}
