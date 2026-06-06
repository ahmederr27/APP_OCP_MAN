// API pour les données du tableau de bord
import axiosInstance from './axios';
import type { ApiResponse } from '@/types/common';
import type { KpiDto, GraphiqueDto, MttrDto } from '@/types/dashboard';

const STATUT_META: Record<string, { label: string; couleur: string }> = {
  EN_ATTENTE: { label: 'En attente', couleur: '#F59E0B' },
  EN_COURS:   { label: 'En cours',   couleur: '#3B82F6' },
  TERMINE:    { label: 'Terminé',    couleur: '#10B981' },
  ANNULE:     { label: 'Annulé',     couleur: '#EF4444' },
};

const PRIORITE_META: Record<string, { label: string; couleur: string }> = {
  HAUTE:   { label: 'Haute',   couleur: '#EF4444' },
  MOYENNE: { label: 'Moyenne', couleur: '#F97316' },
  BASSE:   { label: 'Basse',   couleur: '#22C55E' },
};

/**
 * Récupération des KPIs du dashboard
 */
export const getKpis = async (): Promise<KpiDto> => {
  const response = await axiosInstance.get<ApiResponse<KpiDto>>('/dashboard/kpis');
  return response.data.data;
};

/**
 * Récupération des données pour les graphiques.
 * Le backend renvoie un KpiDto unifié — on transforme ici en GraphiqueDto.
 */
export const getGraphiques = async (): Promise<GraphiqueDto> => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const response = await axiosInstance.get<ApiResponse<any>>('/dashboard/graphiques');
  const d = response.data.data;

  return {
    interventionsParMois: (d.evolutionMensuelle ?? []).map(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (m: any) => ({ mois: m.label as string, valeur: m.count as number, annee: m.annee as number })
    ),

    interventionsParStatut: Object.entries(
      (d.interventionsParStatut ?? {}) as Record<string, number>
    ).map(([statut, count]) => ({
      statut,
      label:   STATUT_META[statut]?.label   ?? statut,
      count:   count as number,
      couleur: STATUT_META[statut]?.couleur ?? '#6B7280',
    })),

    interventionsParPriorite: Object.entries(
      (d.interventionsParPriorite ?? {}) as Record<string, number>
    ).map(([priorite, count]) => ({
      priorite,
      label:   PRIORITE_META[priorite]?.label   ?? priorite,
      count:   count as number,
      couleur: PRIORITE_META[priorite]?.couleur ?? '#6B7280',
    })),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    topEquipementsPannes: (d.topEquipements ?? []).map((e: any, i: number) => ({
      equipementId: String(i),
      nom:       (e.equipement as string)?.split(' (')[0] ?? e.equipement,
      reference: (e.equipement as string)?.match(/\(([^)]+)\)/)?.[1] ?? '',
      nbPannes:  e.count as number,
      dureeTotal: 0,
    })),

    // Non calculé côté backend — tableau vide (graphique masqué côté UI)
    evolutionStockCritique: [],
  };
};

/**
 * Récupération des données MTTR par équipement
 */
export const getMttr = async (): Promise<MttrDto[]> => {
  const response = await axiosInstance.get<ApiResponse<MttrDto[]>>('/dashboard/mttr');
  return response.data.data;
};
