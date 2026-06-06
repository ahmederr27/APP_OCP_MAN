// API pour la gestion des interventions
import axiosInstance from './axios';
import type { ApiResponse, PageResponse } from '@/types/common';
import type {
  Intervention,
  CreateInterventionRequest,
  UpdateInterventionRequest,
  ChangerStatutRequest,
  InterventionFilters,
  InterventionCalendrier,
} from '@/types/intervention';

/**
 * Récupération de la liste paginée des interventions
 */
export const getInterventions = async (
  filters: InterventionFilters = {},
): Promise<PageResponse<Intervention>> => {
  const params = new URLSearchParams();
  if (filters.page !== undefined) params.append('page', String(filters.page));
  if (filters.size !== undefined) params.append('size', String(filters.size));
  if (filters.statut) params.append('statut', filters.statut);
  if (filters.priorite) params.append('priorite', filters.priorite);
  if (filters.technicienId) params.append('technicienId', filters.technicienId);
  if (filters.equipementId) params.append('equipementId', filters.equipementId);
  if (filters.search) params.append('search', filters.search);
  if (filters.dateDebutFrom) params.append('dateDebutFrom', filters.dateDebutFrom);
  if (filters.dateDebutTo) params.append('dateDebutTo', filters.dateDebutTo);

  const response = await axiosInstance.get<ApiResponse<PageResponse<Intervention>>>(
    `/interventions?${params.toString()}`,
  );
  return response.data.data;
};

/**
 * Récupération d'une intervention par son ID
 */
export const getIntervention = async (id: string): Promise<Intervention> => {
  const response = await axiosInstance.get<ApiResponse<Intervention>>(`/interventions/${id}`);
  return response.data.data;
};

/**
 * Création d'une nouvelle intervention
 */
export const createIntervention = async (
  data: CreateInterventionRequest,
): Promise<Intervention> => {
  const response = await axiosInstance.post<ApiResponse<Intervention>>('/interventions', data);
  return response.data.data;
};

/**
 * Mise à jour d'une intervention
 */
export const updateIntervention = async (
  id: string,
  data: UpdateInterventionRequest,
): Promise<Intervention> => {
  const response = await axiosInstance.put<ApiResponse<Intervention>>(
    `/interventions/${id}`,
    data,
  );
  return response.data.data;
};

/**
 * Suppression d'une intervention
 */
export const deleteIntervention = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/interventions/${id}`);
};

/**
 * Changement de statut d'une intervention
 */
export const changerStatutIntervention = async (
  id: string,
  request: ChangerStatutRequest,
): Promise<Intervention> => {
  const response = await axiosInstance.patch<ApiResponse<Intervention>>(
    `/interventions/${id}/statut`,
    request,
  );
  return response.data.data;
};

/**
 * Récupération des interventions pour le calendrier
 */
export const getInterventionsCalendrier = async (
  mois: number,
  annee: number,
): Promise<InterventionCalendrier[]> => {
  const response = await axiosInstance.get<ApiResponse<InterventionCalendrier[]>>(
    `/interventions/calendrier?mois=${mois}&annee=${annee}`,
  );
  return response.data.data;
};

/**
 * Export Excel des interventions
 */
export const exportInterventionsExcel = async (): Promise<Blob> => {
  const response = await axiosInstance.get('/interventions/export/excel', {
    responseType: 'blob',
  });
  return response.data as Blob;
};

/**
 * Export PDF des interventions
 */
export const exportInterventionsPdf = async (): Promise<Blob> => {
  const response = await axiosInstance.get('/interventions/export/pdf', {
    responseType: 'blob',
  });
  return response.data as Blob;
};
