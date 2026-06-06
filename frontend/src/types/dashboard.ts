// Types pour les données du tableau de bord

/**
 * Indicateurs clés de performance (KPIs)
 */
export interface KpiDto {
  // Interventions
  totalInterventions: number;
  interventionsEnCours: number;
  interventionsTerminees: number;
  interventionsEnAttente: number;
  tauxResolution: number; // pourcentage
  // Équipements
  totalEquipements: number;
  equipementsActifs: number;
  equipementsEnPanne: number;
  equipementsMaintenance: number;
  // Stock
  totalPieces: number;
  piecesStockCritique: number;
  valeurStockTotal: number;
  // Performance
  mttr: number; // Mean Time To Repair en heures
  mttf: number; // Mean Time To Failure en heures
  disponibilite: number; // pourcentage
}

/**
 * Données pour les graphiques du dashboard
 */
export interface GraphiqueDto {
  // Interventions par mois (12 derniers mois)
  interventionsParMois: MoisData[];
  // Répartition par statut
  interventionsParStatut: StatutData[];
  // Répartition par priorité
  interventionsParPriorite: PrioriteData[];
  // Top équipements avec le plus de pannes
  topEquipementsPannes: EquipementPanneData[];
  // Évolution du stock critique
  evolutionStockCritique: MoisData[];
}

export interface MoisData {
  mois: string;
  valeur: number;
  annee?: number;
}

export interface StatutData {
  statut: string;
  label: string;
  count: number;
  couleur: string;
}

export interface PrioriteData {
  priorite: string;
  label: string;
  count: number;
  couleur: string;
}

export interface EquipementPanneData {
  equipementId: string;
  nom: string;
  reference: string;
  nbPannes: number;
  dureeTotal: number; // en heures
}

/**
 * Données MTTR par équipement
 */
export interface MttrDto {
  equipementId: string;
  nom: string;
  reference: string;
  mttr: number; // heures
  nbInterventions: number;
}
