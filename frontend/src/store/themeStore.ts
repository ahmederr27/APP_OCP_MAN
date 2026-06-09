// Store Zustand pour la gestion du thème clair/sombre
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark';

interface ThemeStore {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

/**
 * Store de thème persisté dans localStorage
 * Synchronise la classe CSS 'dark' sur le document
 */
export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'light',

      // Basculer entre clair et sombre
      toggleTheme: () => {
        const prochainTheme: Theme = get().theme === 'light' ? 'dark' : 'light';
        set({ theme: prochainTheme });
        document.documentElement.classList.toggle('dark', prochainTheme === 'dark');
      },

      // Définir explicitement le thème
      setTheme: (theme: Theme) => {
        set({ theme });
        document.documentElement.classList.toggle('dark', theme === 'dark');
      },
    }),
    {
      name: 'ocp-gmao-theme', // Clé dans localStorage
      // Appliquer le thème au rechargement de la page
      onRehydrateStorage: () => (state) => {
        if (state) {
          document.documentElement.classList.toggle('dark', state.theme === 'dark');
        }
      },
    }
  )
);
