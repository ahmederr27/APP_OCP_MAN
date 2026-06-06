// API pour la gestion du stock de pièces de rechange
import axiosInstance from './axios';
import type { ApiResponse, PageResponse } from '@/types/common';
import type {
  PieceRechange,
  MouvementStock,
  MouvementRequest,
  CreatePieceRequest,
  UpdatePieceRequest,
  AlerteStock,
  StockFilters,
} from '@/types/stock';

/**
 * Récupération de la liste paginée des pièces de rechange
 */
export const getPieces = async (filters: StockFilters = {}): Promise<PageResponse<PieceRechange>> => {
  const params = new URLSearchParams();
  if (filters.page !== undefined) params.append('page', String(filters.page));
  if (filters.size !== undefined) params.append('size', String(filters.size));
  if (filters.categorie) params.append('categorie', filters.categorie);
  if (filters.stockCritique !== undefined) params.append('stockCritique', String(filters.stockCritique));
  if (filters.fournisseurId) params.append('fournisseurId', filters.fournisseurId);
  if (filters.search) params.append('search', filters.search);

  const response = await axiosInstance.get<ApiResponse<PageResponse<PieceRechange>>>(
    `/pieces?${params.toString()}`,
  );
  return response.data.data;
};

/**
 * Récupération d'une pièce par son ID
 */
export const getPiece = async (id: string): Promise<PieceRechange> => {
  const response = await axiosInstance.get<ApiResponse<PieceRechange>>(`/pieces/${id}`);
  return response.data.data;
};

/**
 * Création d'une nouvelle pièce de rechange
 */
export const createPiece = async (data: CreatePieceRequest): Promise<PieceRechange> => {
  const response = await axiosInstance.post<ApiResponse<PieceRechange>>('/pieces', data);
  return response.data.data;
};

/**
 * Mise à jour d'une pièce de rechange
 */
export const updatePiece = async (
  id: string,
  data: UpdatePieceRequest,
): Promise<PieceRechange> => {
  const response = await axiosInstance.put<ApiResponse<PieceRechange>>(`/pieces/${id}`, data);
  return response.data.data;
};

/**
 * Suppression d'une pièce de rechange
 */
export const deletePiece = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/pieces/${id}`);
};

/**
 * Récupération des pièces en stock critique
 */
export const getPiecesStockCritique = async (): Promise<PieceRechange[]> => {
  const response = await axiosInstance.get<ApiResponse<PieceRechange[]>>('/pieces/stock-critique');
  return response.data.data;
};

/**
 * Entrée de stock
 */
export const entreeStock = async (data: MouvementRequest): Promise<MouvementStock> => {
  const response = await axiosInstance.post<ApiResponse<MouvementStock>>('/stock/entree', data);
  return response.data.data;
};

/**
 * Sortie de stock
 */
export const sortieStock = async (data: MouvementRequest): Promise<MouvementStock> => {
  const response = await axiosInstance.post<ApiResponse<MouvementStock>>('/stock/sortie', data);
  return response.data.data;
};

/**
 * Historique des mouvements de stock
 */
export const getHistoriqueMouvements = async (
  page = 0,
  size = 20,
): Promise<PageResponse<MouvementStock>> => {
  const response = await axiosInstance.get<ApiResponse<PageResponse<MouvementStock>>>(
    `/stock/historique?page=${page}&size=${size}`,
  );
  return response.data.data;
};

/**
 * Alertes de stock critique
 */
export const getAlertesStock = async (): Promise<AlerteStock[]> => {
  const response = await axiosInstance.get<ApiResponse<AlerteStock[]>>('/stock/alertes');
  return response.data.data;
};

/**
 * Export Excel du stock
 */
export const exportStockExcel = async (): Promise<Blob> => {
  const response = await axiosInstance.get('/pieces/export/excel', {
    responseType: 'blob',
  });
  return response.data as Blob;
};
