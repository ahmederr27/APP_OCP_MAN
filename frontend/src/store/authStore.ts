// Store Zustand pour la gestion de l'authentification
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User } from '@/types/auth';

/**
 * Interface du store d'authentification
 */
interface AuthState {
  // Données de l'utilisateur connecté
  user: User | null;
  // Token JWT d'accès
  accessToken: string | null;
  // Token de rafraîchissement
  refreshToken: string | null;
  // Statut de chargement initial
  isLoading: boolean;

  // Actions
  login: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setLoading: (isLoading: boolean) => void;
}

/**
 * Store d'authentification persisté dans localStorage
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,

      // Connexion : enregistrement des données utilisateur et tokens
      login: (user: User, accessToken: string, refreshToken: string) => {
        set({ user, accessToken, refreshToken, isLoading: false });
      },

      // Déconnexion : nettoyage de tous les états
      logout: () => {
        set({ user: null, accessToken: null, refreshToken: null, isLoading: false });
      },

      // Mise à jour du profil utilisateur
      setUser: (user: User) => {
        set({ user });
      },

      // Mise à jour des tokens après refresh
      setTokens: (accessToken: string, refreshToken: string) => {
        set({ accessToken, refreshToken });
      },

      // Mise à jour du statut de chargement
      setLoading: (isLoading: boolean) => {
        set({ isLoading });
      },
    }),
    {
      name: 'gmao-auth', // Clé dans localStorage
      storage: createJSONStorage(() => localStorage),
      // Ne persister que les tokens, pas l'état de chargement
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    },
  ),
);
