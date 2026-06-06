// API pour la gestion des équipements
import axiosInstance from './axios';
import type { ApiResponse, PageResponse } from '@/types/common';
import type {
  Equipement,
  CreateEquipementRequest,
  UpdateEquipementRequest,
  HistoriquePanne,
  EquipementFilters,
} from '@/types/equipement';

/**
 * Récupération de la liste paginée des équipements
 */
export const getEquipements = async (
  filters: EquipementFilters = {},
): Promise<PageResponse<Equipement>> => {
  const params = new URLSearchParams();
  if (filters.page !== undefined) params.append('page', String(filters.page));
  if (filters.size !== undefined) params.append('size', String(filters.size));
  if (filters.statut) params.append('statut', filters.statut);
  if (filters.categorie) params.append('categorie', filters.categorie);
  if (filters.localisation) params.append('localisation', filters.localisation);
  if (filters.search) params.append('search', filters.search);

  const response = await axiosInstance.get<ApiResponse<PageResponse<Equipement>>>(
    `/equipements?${params.toString()}`,
  );
  return response.data.data;
};

/**
 * Récupération d'un équipement par son ID
 */
export const getEquipement = async (id: string): Promise<Equipement> => {
  const response = await axiosInstance.get<ApiResponse<Equipement>>(`/equipements/${id}`);
  return response.data.data;
};

/**
 * Création d'un nouvel équipement
 */
export const createEquipement = async (data: CreateEquipementRequest): Promise<Equipement> => {
  const response = await axiosInstance.post<ApiResponse<Equipement>>('/equipements', data);
  return response.data.data;
};

/**
 * Mise à jour d'un équipement
 */
export const updateEquipement = async (
  id: string,
  data: UpdateEquipementRequest,
): Promise<Equipement> => {
  const response = await axiosInstance.put<ApiResponse<Equipement>>(`/equipements/${id}`, data);
  return response.data.data;
};

/**
 * Suppression d'un équipement
 */
export const deleteEquipement = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/equipements/${id}`);
};

/**
 * Scan QR code - récupération d'un équipement par son QR code
 */
export const getEquipementByQrCode = async (qrCode: string): Promise<Equipement> => {
  const response = await axiosInstance.get<ApiResponse<Equipement>>(
    `/equipements/scan/${qrCode}`,
  );
  return response.data.data;
};

/**
 * Récupération de l'historique des pannes d'un équipement
 */
export const getHistoriquePannes = async (id: string): Promise<HistoriquePanne[]> => {
  const response = await axiosInstance.get<ApiResponse<HistoriquePanne[]>>(
    `/equipements/${id}/historique`,
  );
  return response.data.data;
};
