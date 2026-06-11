// Hooks TanStack Query pour la gestion des interventions
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as interventionApi from '@/api/intervention.api';
import { withMockFallback } from '@/lib/utils';
import { MOCK_INTERVENTIONS } from '@/lib/mockData';
import type {
  InterventionFilters,
  CreateInterventionRequest,
  UpdateInterventionRequest,
  ChangerStatutRequest,
} from '@/types/intervention';
import type { PageResponse } from '@/types/common';
import type { Intervention } from '@/types/intervention';

export const interventionKeys = {
  all: ['interventions'] as const,
  lists: () => [...interventionKeys.all, 'list'] as const,
  list: (filters: InterventionFilters) => [...interventionKeys.lists(), filters] as const,
  details: () => [...interventionKeys.all, 'detail'] as const,
  detail: (id: string) => [...interventionKeys.details(), id] as const,
  calendrier: (mois: number, annee: number) =>
    [...interventionKeys.all, 'calendrier', mois, annee] as const,
};

// Page mock construite à partir des données de démonstration
const mockPage = (filters: InterventionFilters): PageResponse<Intervention> => {
  let data = [...MOCK_INTERVENTIONS];
  if (filters.statut) data = data.filter((i) => i.statut === filters.statut);
  if (filters.priorite) data = data.filter((i) => i.priorite === filters.priorite);
  if (filters.search) {
    const q = filters.search.toLowerCase();
    data = data.filter(
      (i) =>
        i.titre.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q),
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

export const useInterventions = (filters: InterventionFilters = {}) => {
  return useQuery({
    queryKey: interventionKeys.list(filters),
    queryFn: () =>
      withMockFallback(
        () => interventionApi.getInterventions(filters),
        mockPage(filters),
      ),
    staleTime: 30_000,
  });
};

export const useIntervention = (id: string) => {
  return useQuery({
    queryKey: interventionKeys.detail(id),
    queryFn: () =>
      withMockFallback(
        () => interventionApi.getIntervention(id),
        MOCK_INTERVENTIONS.find((i) => i.id === id) ?? MOCK_INTERVENTIONS[0],
      ),
    enabled: !!id,
  });
};

export const useInterventionsCalendrier = (mois: number, annee: number) => {
  return useQuery({
    queryKey: interventionKeys.calendrier(mois, annee),
    queryFn: () =>
      withMockFallback(
        () => interventionApi.getInterventionsCalendrier(mois, annee),
        [],
      ),
    staleTime: 60_000,
  });
};

export const useCreateIntervention = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateInterventionRequest) => interventionApi.createIntervention(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: interventionKeys.lists() });
      toast.success('Intervention créée avec succès');
    },
    onError: (error: Error) => toast.error(error?.message ?? 'Erreur lors de la création'),
  });
};

export const useUpdateIntervention = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateInterventionRequest }) =>
      interventionApi.updateIntervention(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: interventionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: interventionKeys.detail(id) });
      toast.success('Intervention mise à jour');
    },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });
};

export const useDeleteIntervention = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => interventionApi.deleteIntervention(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: interventionKeys.lists() });
      toast.success('Intervention supprimée');
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });
};

export const useChangerStatut = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: ChangerStatutRequest }) =>
      interventionApi.changerStatutIntervention(id, request),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: interventionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: interventionKeys.detail(id) });
      toast.success('Statut mis à jour');
    },
    onError: () => toast.error('Erreur lors du changement de statut'),
  });
};
