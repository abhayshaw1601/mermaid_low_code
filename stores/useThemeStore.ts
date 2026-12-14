import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeName } from '@/types/graph';
import { normalizeThemeName } from '@/lib/themes';

interface ThemeState {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'dark',

      setTheme: (theme: ThemeName) => {
        const normalized = normalizeThemeName(theme);
        set({ theme: normalized });
        if (typeof document !== 'undefined') {
          document.documentElement.setAttribute('data-theme', normalized);
        }
      },

      toggleTheme: () => {
        const next: ThemeName = get().theme === 'dark' ? 'light' : 'dark';
        get().setTheme(next);
      },
    }),
    {
      name: 'mermaid-theme-storage',
      onRehydrateStorage: () => (state) => {
        if (state) {
          const normalized = normalizeThemeName(state.theme);
          if (normalized !== state.theme) {
            state.setTheme(normalized);
          } else if (typeof document !== 'undefined') {
            document.documentElement.setAttribute('data-theme', normalized);
          }
        }
      },
    }
  )
);
