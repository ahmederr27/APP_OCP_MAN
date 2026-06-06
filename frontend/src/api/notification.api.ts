// API pour la gestion des notifications
import axiosInstance from './axios';
import type { ApiResponse, PageResponse } from '@/types/common';
import type { Notification } from '@/types/notification';

/**
 * Récupération des notifications de l'utilisateur connecté
 */
export const getNotifications = async (
  page = 0,
  size = 20,
): Promise<PageResponse<Notification>> => {
  const response = await axiosInstance.get<ApiResponse<PageResponse<Notification>>>(
    `/notifications?page=${page}&size=${size}`,
  );
  return response.data.data;
};

/**
 * Marquer une notification comme lue
 */
export const marquerCommeLu = async (id: string): Promise<Notification> => {
  const response = await axiosInstance.patch<ApiResponse<Notification>>(
    `/notifications/${id}/lu`,
  );
  return response.data.data;
};

/**
 * Marquer toutes les notifications comme lues
 */
export const marquerToutCommeLu = async (): Promise<void> => {
  await axiosInstance.patch('/notifications/marquer-tout-lu');
};

/**
 * Récupération du nombre de notifications non lues
 */
export const getNombreNonLues = async (): Promise<number> => {
  const response = await axiosInstance.get<ApiResponse<number>>('/notifications/non-lues/count');
  return response.data.data;
};
