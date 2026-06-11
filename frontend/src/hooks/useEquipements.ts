// Hooks TanStack Query pour la gestion des équipements
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as equipementApi from '@/api/equipement.api';
import { withMockFallback } from '@/lib/utils';
import { MOCK_EQUIPEMENTS } from '@/lib/mockData';
import type {
  EquipementFilters,
  CreateEquipementRequest,
  UpdateEquipementRequest,
} from '@/types/equipement';
import type { PageResponse } from '@/types/common';
import type { Equipement } from '@/types/equipement';

export const equipementKeys = {
  all: ['equipements'] as const,
  lists: () => [...equipementKeys.all, 'list'] as const,
  list: (filters: EquipementFilters) => [...equipementKeys.lists(), filters] as const,
  details: () => [...equipementKeys.all, 'detail'] as const,
  detail: (id: string) => [...equipementKeys.details(), id] as const,
  historique: (id: string) => [...equipementKeys.all, 'historique', id] as const,
  qrCode: (qrCode: string) => [...equipementKeys.all, 'qrcode', qrCode] as const,
};

const mockPage = (filters: EquipementFilters): PageResponse<Equipement> => {
  let data = [...MOCK_EQUIPEMENTS];
  if (filters.statut) data = data.filter((e) => e.statut === filters.statut);
  if (filters.categorie) data = data.filter((e) => e.categorie === filters.categorie);
  if (filters.search) {
    const q = filters.search.toLowerCase();
    data = data.filter(
      (e) =>
        e.nom.toLowerCase().includes(q) ||
        e.reference.toLowerCase().includes(q),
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

export const useEquipements = (filters: EquipementFilters = {}) => {
  return useQuery({
    queryKey: equipementKeys.list(filters),
    queryFn: () =>
      withMockFallback(
        () => equipementApi.getEquipements(filters),
        mockPage(filters),
      ),
    staleTime: 60_000,
  });
};

export const useEquipement = (id: string) => {
  return useQuery({
    queryKey: equipementKeys.detail(id),
    queryFn: () =>
      withMockFallback(
        () => equipementApi.getEquipement(id),
        MOCK_EQUIPEMENTS.find((e) => e.id === id) ?? MOCK_EQUIPEMENTS[0],
      ),
    enabled: !!id,
  });
};

export const useHistoriquePannes = (id: string) => {
  return useQuery({
    queryKey: equipementKeys.historique(id),
    queryFn: () => withMockFallback(() => equipementApi.getHistoriquePannes(id), []),
    enabled: !!id,
  });
};

export const useCreateEquipement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateEquipementRequest) => equipementApi.createEquipement(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: equipementKeys.lists() });
      toast.success('Équipement créé avec succès');
    },
    onError: (error: Error) => toast.error(error?.message ?? 'Erreur lors de la création'),
  });
};

export const useUpdateEquipement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEquipementRequest }) =>
      equipementApi.updateEquipement(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: equipementKeys.lists() });
      queryClient.invalidateQueries({ queryKey: equipementKeys.detail(id) });
      toast.success('Équipement mis à jour');
    },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });
};

export const useDeleteEquipement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => equipementApi.deleteEquipement(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: equipementKeys.lists() });
      toast.success('Équipement supprimé');
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });
};
