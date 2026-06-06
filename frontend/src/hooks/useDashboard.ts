// Hooks TanStack Query pour les données du dashboard
import { useQuery } from '@tanstack/react-query';
import * as dashboardApi from '@/api/dashboard.api';
import { withMockFallback } from '@/lib/utils';
import { MOCK_KPIS, MOCK_GRAPHIQUES } from '@/lib/mockData';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  kpis: () => [...dashboardKeys.all, 'kpis'] as const,
  graphiques: () => [...dashboardKeys.all, 'graphiques'] as const,
  mttr: () => [...dashboardKeys.all, 'mttr'] as const,
};

export const useKpis = () => {
  return useQuery({
    queryKey: dashboardKeys.kpis(),
    queryFn: () => withMockFallback(dashboardApi.getKpis, MOCK_KPIS),
    staleTime: 60_000,
    refetchInterval: 120_000,
  });
};

export const useGraphiques = () => {
  return useQuery({
    queryKey: dashboardKeys.graphiques(),
    queryFn: () => withMockFallback(dashboardApi.getGraphiques, MOCK_GRAPHIQUES),
    staleTime: 300_000,
  });
};

export const useMttr = () => {
  return useQuery({
    queryKey: dashboardKeys.mttr(),
    queryFn: () => withMockFallback(dashboardApi.getMttr, []),
    staleTime: 300_000,
  });
};
