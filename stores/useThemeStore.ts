import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeName, ThemeTokens } from '@/types/graph';
import { THEMES } from '@/lib/themes';

interface ThemeState {
  theme: ThemeName;
  customTokens: ThemeTokens;
  setTheme: (theme: ThemeName) => void;
  setCustomTokens: (tokens: Partial<ThemeTokens>) => void;
}

const DEFAULT_CUSTOM_TOKENS: ThemeTokens = {
  name: 'custom',
  label: 'Custom Theme',
  bg: '#121217',
  surface: '#1c1c24',
  surfaceSubtle: '#262633',
  accent: '#a855f7',
  accentSecondary: '#ec4899',
  text: '#f8fafc',
  textMuted: '#94a3b8',
  border: '#334155',
  edge: '#818cf8',
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'dark-tech',
      customTokens: DEFAULT_CUSTOM_TOKENS,

      setTheme: (theme: ThemeName) => {
        set({ theme });
        if (typeof document !== 'undefined') {
          document.documentElement.setAttribute('data-theme', theme);
          if (theme === 'custom') {
            const tokens = get().customTokens;
            applyTokensToDocument(tokens);
          }
        }
      },

      setCustomTokens: (partialTokens: Partial<ThemeTokens>) => {
        const updated = { ...get().customTokens, ...partialTokens };
        set({ customTokens: updated });
        if (get().theme === 'custom' && typeof document !== 'undefined') {
          applyTokensToDocument(updated);
        }
      },
    }),
    {
      name: 'mermaid-theme-storage',
      onRehydrateStorage: () => (state) => {
        if (state && typeof document !== 'undefined') {
          document.documentElement.setAttribute('data-theme', state.theme);
          if (state.theme === 'custom') {
            applyTokensToDocument(state.customTokens);
          }
        }
      },
    }
  )
);

function applyTokensToDocument(tokens: ThemeTokens) {
  const root = document.documentElement;
  root.style.setProperty('--bg', tokens.bg);
  root.style.setProperty('--surface', tokens.surface);
  root.style.setProperty('--surface-subtle', tokens.surfaceSubtle);
  root.style.setProperty('--accent', tokens.accent);
  root.style.setProperty('--accent-secondary', tokens.accentSecondary);
  root.style.setProperty('--text', tokens.text);
  root.style.setProperty('--text-muted', tokens.textMuted);
  root.style.setProperty('--border', tokens.border);
  root.style.setProperty('--edge', tokens.edge);
}
