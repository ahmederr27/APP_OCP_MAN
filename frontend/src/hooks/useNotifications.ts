// Hooks pour la gestion des notifications
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import * as notificationApi from '@/api/notification.api';
import type { NotificationWS } from '@/types/notification';
import type { PageResponse } from '@/types/common';
import type { Notification } from '@/types/notification';
import { withMockFallback } from '@/lib/utils';

// Données mock utilisées en mode démo (backend inaccessible)
const MOCK_PAGE_NOTIFICATIONS: PageResponse<Notification> = {
  content: [],
  totalElements: 0,
  totalPages: 0,
  size: 20,
  number: 0,
  first: true,
  last: true,
  empty: true,
};

// Clés de cache
export const notificationKeys = {
  all: ['notifications'] as const,
  list: (page: number) => [...notificationKeys.all, 'list', page] as const,
  count: () => [...notificationKeys.all, 'count'] as const,
};

/**
 * Hook pour la liste paginée des notifications
 * Bascule en mode démo (liste vide) si le backend est inaccessible.
 */
export const useNotifications = (page = 0) => {
  return useQuery({
    queryKey: notificationKeys.list(page),
    queryFn: () =>
      withMockFallback(
        () => notificationApi.getNotifications(page),
        MOCK_PAGE_NOTIFICATIONS,
      ),
    staleTime: 30_000,
  });
};

/**
 * Hook pour le nombre de notifications non lues
 * Retourne 0 en mode démo si le backend est inaccessible.
 */
export const useNombreNotificationsNonLues = () => {
  return useQuery({
    queryKey: notificationKeys.count(),
    queryFn: () => withMockFallback(notificationApi.getNombreNonLues, 0),
    staleTime: 30_000,
    refetchInterval: 60_000, // Rafraîchir toutes les minutes
  });
};

/**
 * Hook pour marquer une notification comme lue
 */
export const useMarquerCommeLu = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationApi.marquerCommeLu(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
};

/**
 * Hook pour marquer toutes les notifications comme lues
 */
export const useMarquerToutCommeLu = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: notificationApi.marquerToutCommeLu,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      toast.success('Toutes les notifications ont été lues');
    },
  });
};

/**
 * Hook pour les notifications WebSocket en temps réel
 */
export const useNotificationsWebSocket = () => {
  const { accessToken } = useAuthStore();
  const queryClient = useQueryClient();
  const wsRef = useRef<WebSocket | null>(null);

  const connectWebSocket = useCallback(() => {
    if (!accessToken) return;

    // Connexion WebSocket avec le token JWT
    const wsUrl = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws/notifications?token=${accessToken}`;

    try {
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('[WebSocket] Connexion notifications établie');
      };

      wsRef.current.onmessage = (event: MessageEvent) => {
        try {
          const notification = JSON.parse(event.data as string) as NotificationWS;
          // Afficher un toast pour les nouvelles notifications
          toast(notification.message, {
            icon: '🔔',
            duration: 5000,
          });
          // Invalider le cache des notifications
          queryClient.invalidateQueries({ queryKey: notificationKeys.all });
        } catch {
          console.error('[WebSocket] Erreur de parsing notification');
        }
      };

      wsRef.current.onclose = () => {
        console.log('[WebSocket] Connexion notifications fermée');
        // Reconnexion automatique après 5 secondes
        setTimeout(connectWebSocket, 5000);
      };

      wsRef.current.onerror = (error) => {
        console.error('[WebSocket] Erreur:', error);
      };
    } catch {
      console.error('[WebSocket] Impossible de se connecter');
    }
  }, [accessToken, queryClient]);

  useEffect(() => {
    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connectWebSocket]);
};
