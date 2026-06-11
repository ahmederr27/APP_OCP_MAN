// Hooks TanStack Query pour la gestion du stock
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as stockApi from '@/api/stock.api';
import { withMockFallback } from '@/lib/utils';
import { MOCK_PIECES } from '@/lib/mockData';
import type {
  StockFilters,
  MouvementRequest,
  CreatePieceRequest,
  UpdatePieceRequest,
} from '@/types/stock';
import type { PageResponse } from '@/types/common';
import type { PieceRechange } from '@/types/stock';

export const stockKeys = {
  all: ['stock'] as const,
  pieces: () => [...stockKeys.all, 'pieces'] as const,
  piecesList: (filters: StockFilters) => [...stockKeys.pieces(), filters] as const,
  piece: (id: string) => [...stockKeys.pieces(), id] as const,
  critique: () => [...stockKeys.pieces(), 'critique'] as const,
  alertes: () => [...stockKeys.all, 'alertes'] as const,
  historique: (page: number) => [...stockKeys.all, 'historique', page] as const,
};

const mockPage = (filters: StockFilters): PageResponse<PieceRechange> => {
  let data = [...MOCK_PIECES];
  if (filters.categorie) data = data.filter((p) => p.categorie === filters.categorie);
  if (filters.stockCritique) data = data.filter((p) => p.stockCritique);
  if (filters.search) {
    const q = filters.search.toLowerCase();
    data = data.filter(
      (p) =>
        p.designation.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q),
    );
  }
  return {
    content: data,
    totalElements: data.length,
    totalPages: 1,
    size: 20,
    number: 0,
    first: true,
    last: true,
    empty: data.length === 0,
  };
};

const mockCritique = MOCK_PIECES.filter((p) => p.stockCritique);

export const usePieces = (filters: StockFilters = {}) => {
  return useQuery({
    queryKey: stockKeys.piecesList(filters),
    queryFn: () => withMockFallback(() => stockApi.getPieces(filters), mockPage(filters)),
    staleTime: 30_000,
  });
};

export const usePiece = (id: string) => {
  return useQuery({
    queryKey: stockKeys.piece(id),
    queryFn: () =>
      withMockFallback(
        () => stockApi.getPiece(id),
        MOCK_PIECES.find((p) => p.id === id) ?? MOCK_PIECES[0],
      ),
    enabled: !!id,
  });
};

export const usePiecesStockCritique = () => {
  return useQuery({
    queryKey: stockKeys.critique(),
    queryFn: () => withMockFallback(stockApi.getPiecesStockCritique, mockCritique),
    staleTime: 60_000,
  });
};

export const useAlertesStock = () => {
  return useQuery({
    queryKey: stockKeys.alertes(),
    queryFn: () => withMockFallback(stockApi.getAlertesStock, []),
    staleTime: 60_000,
    refetchInterval: 300_000,
  });
};

export const useHistoriqueMouvements = (page = 0) => {
  return useQuery({
    queryKey: stockKeys.historique(page),
    queryFn: () =>
      withMockFallback(() => stockApi.getHistoriqueMouvements(page), {
        content: [],
        totalElements: 0,
        totalPages: 0,
        size: 20,
        number: 0,
        first: true,
        last: true,
        empty: true,
      }),
    staleTime: 30_000,
  });
};

export const useCreatePiece = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePieceRequest) => stockApi.createPiece(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: stockKeys.pieces() });
      toast.success('Pièce créée avec succès');
    },
    onError: (error: Error) => toast.error(error?.message ?? 'Erreur lors de la création'),
  });
};

export const useUpdatePiece = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePieceRequest }) =>
      stockApi.updatePiece(id, data),
    onSuccess: (updatedPiece) => {
      queryClient.invalidateQueries({ queryKey: stockKeys.pieces() });
      queryClient.invalidateQueries({ queryKey: stockKeys.piece(updatedPiece.id) });
      toast.success('Pièce mise à jour');
    },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });
};

export const useDeletePiece = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => stockApi.deletePiece(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: stockKeys.pieces() });
      toast.success('Pièce supprimée');
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });
};

export const useEntreeStock = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: MouvementRequest) => stockApi.entreeStock(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: stockKeys.pieces() });
      queryClient.invalidateQueries({ queryKey: stockKeys.alertes() });
      toast.success('Entrée de stock enregistrée');
    },
    onError: () => toast.error("Erreur lors de l'entrée de stock"),
  });
};

export const useSortieStock = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: MouvementRequest) => stockApi.sortieStock(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: stockKeys.pieces() });
      queryClient.invalidateQueries({ queryKey: stockKeys.alertes() });
      toast.success('Sortie de stock enregistrée');
    },
    onError: () => toast.error("Erreur lors de la sortie de stock"),
  });
};
