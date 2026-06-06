// Hook personnalisé pour l'authentification
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import * as authApi from '@/api/auth.api';
import { mockLogin } from '@/lib/mockData';
import { type LoginRequest, type Role, Role as RoleEnum } from '@/types/auth';

/**
 * Hook principal d'authentification
 * Tente d'abord le backend réel, puis bascule en mode démo si indisponible
 */
export const useAuth = () => {
  const { user, accessToken, login, logout: logoutStore } = useAuthStore();
  const navigate = useNavigate();

  // Mutation de connexion avec fallback mode démo
  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      try {
        // Tentative de connexion sur le backend réel
        return await authApi.login(credentials);
      } catch (error: unknown) {
        const status = (error as { response?: { status?: number } }).response?.status;
        // Fallback mode démo si le backend est off (pas de réponse) ou erreur 5xx (proxy Vite 500/502)
        const shouldFallback = !status || status >= 500;
        if (shouldFallback) {
          return mockLogin(credentials.email, credentials.password);
        }
        throw error;
      }
    },
    onSuccess: (data) => {
      login(data.user, data.accessToken, data.refreshToken);
      const isDemo = data.accessToken.startsWith('mock-token-');
      toast.success(
        `Bienvenue, ${data.user.prenom} ${data.user.nom} !${isDemo ? ' (Mode démo)' : ''}`,
      );
      // TECHNICIEN n'a pas accès au dashboard — rediriger vers interventions
      const home = data.user.role === RoleEnum.TECHNICIEN ? '/interventions' : '/dashboard';
      navigate(home);
    },
    onError: (error: unknown) => {
      const message =
        error instanceof Error ? error.message : 'Email ou mot de passe incorrect';
      toast.error(message);
    },
  });

  // Mutation de déconnexion
  const logoutMutation = useMutation({
    mutationFn: async () => {
      // En mode démo, pas d'appel backend
      const isDemo = accessToken?.startsWith('mock-token-');
      if (!isDemo) {
        await authApi.logout();
      }
    },
    onSettled: () => {
      logoutStore();
      navigate('/login');
      toast.success('Déconnexion réussie');
    },
  });

  // Vérification des permissions par rôle
  const hasRole = (...roles: Role[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  // Vérifie si on est en mode démo (sans backend)
  const isDemoMode = accessToken?.startsWith('mock-token-') ?? false;

  return {
    user,
    isAuthenticated: !!accessToken && !!user,
    isLoading: loginMutation.isPending,
    isDemoMode,
    login: loginMutation.mutate,
    logout: logoutMutation.mutate,
    hasRole,
  };
};
