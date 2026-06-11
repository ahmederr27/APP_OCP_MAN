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
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortDir) params.append('sortDir', filters.sortDir);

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

// Couleurs FullCalendar par statut
const COULEURS_STATUT: Record<string, string> = {
  EN_ATTENTE: '#F59E0B',
  EN_COURS:   '#3B82F6',
  TERMINE:    '#10B981',
  ANNULE:     '#EF4444',
};

/**
 * Récupération des interventions pour le calendrier.
 * Le backend renvoie des InterventionDto — on transforme ici en format FullCalendar.
 */
export const getInterventionsCalendrier = async (
  mois: number,
  annee: number,
): Promise<InterventionCalendrier[]> => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const response = await axiosInstance.get<ApiResponse<any[]>>(
    `/interventions/calendrier?mois=${mois}&annee=${annee}`,
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (response.data.data ?? []).map((i: any): InterventionCalendrier => ({
    id:    i.id,
    title: i.titre ?? i.title ?? 'Intervention',
    // Fallback sur createdAt si dateDebut absent (interventions non encore planifiées)
    start: i.dateDebut ?? i.createdAt ?? i.start,
    // Fallback : calculer la fin depuis dureeEstimee si dateFin absent
    end: (() => {
      if (i.dateFin) return i.dateFin;
      if (i.dateDebut && i.dureeEstimee) {
        const d = new Date(i.dateDebut);
        d.setHours(d.getHours() + i.dureeEstimee);
        return d.toISOString();
      }
      return i.end;
    })(),
    color: COULEURS_STATUT[i.statut] ?? '#6B7280',
    extendedProps: {
      statut:     i.statut,
      priorite:   i.priorite,
      technicien: i.technicien?.nomComplet ?? i.technicien,
      equipement: i.equipement?.nom ?? i.equipement ?? '',
    },
  }));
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
