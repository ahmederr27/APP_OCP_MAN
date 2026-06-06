// API pour les données du tableau de bord
import axiosInstance from './axios';
import type { ApiResponse } from '@/types/common';
import type { KpiDto, GraphiqueDto, MttrDto } from '@/types/dashboard';

/**
 * Récupération des KPIs du dashboard
 */
export const getKpis = async (): Promise<KpiDto> => {
  const response = await axiosInstance.get<ApiResponse<KpiDto>>('/dashboard/kpis');
  return response.data.data;
};

/**
 * Récupération des données pour les graphiques
 */
export const getGraphiques = async (): Promise<GraphiqueDto> => {
  const response = await axiosInstance.get<ApiResponse<GraphiqueDto>>('/dashboard/graphiques');
  return response.data.data;
};

/**
 * Récupération des données MTTR par équipement
 */
export const getMttr = async (): Promise<MttrDto[]> => {
  const response = await axiosInstance.get<ApiResponse<MttrDto[]>>('/dashboard/mttr');
  return response.data.data;
};
