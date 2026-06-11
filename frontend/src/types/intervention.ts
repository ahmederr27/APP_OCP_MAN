// Types pour la gestion des interventions de maintenance
import type { User } from './auth';
import type { Equipement } from './equipement';

/**
 * Statuts possibles d'une intervention
 */
export enum StatutIntervention {
  EN_ATTENTE = 'EN_ATTENTE',
  EN_COURS = 'EN_COURS',
  TERMINE = 'TERMINE',
  ANNULE = 'ANNULE',
}

/**
 * Libellés français des statuts
 */
export const StatutInterventionLabels: Record<StatutIntervention, string> = {
  [StatutIntervention.EN_ATTENTE]: 'En attente',
  [StatutIntervention.EN_COURS]: 'En cours',
  [StatutIntervention.TERMINE]: 'Terminé',
  [StatutIntervention.ANNULE]: 'Annulé',
};

/**
 * Priorités d'une intervention
 */
export enum PrioriteIntervention {
  HAUTE = 'HAUTE',
  MOYENNE = 'MOYENNE',
  BASSE = 'BASSE',
}

/**
 * Libellés français des priorités
 */
export const PrioriteInterventionLabels: Record<PrioriteIntervention, string> = {
  [PrioriteIntervention.HAUTE]: 'Haute',
  [PrioriteIntervention.MOYENNE]: 'Moyenne',
  [PrioriteIntervention.BASSE]: 'Basse',
};

/**
 * Entité intervention complète (réponse API)
 */
export interface Intervention {
  id: string;
  titre: string;
  description: string;
  statut: StatutIntervention;
  priorite: PrioriteIntervention;
  equipement: Equipement;
  technicien?: User;
  ingenieur?: User;
  dateDebut?: string;
  dateFin?: string;
  dureeEstimee?: number;
  rapport?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Requête de création d'une intervention
 */
export interface CreateInterventionRequest {
  titre: string;
  description: string;
  statut?: StatutIntervention;
  priorite: PrioriteIntervention;
  equipementId: string;
  technicienId?: string;
  ingenieurId?: string;
  dateDebut?: string;
  dateFin?: string;
  dureeEstimee?: number;
}

/**
 * Requête de mise à jour d'une intervention
 */
export interface UpdateInterventionRequest extends Partial<CreateInterventionRequest> {
  rapport?: string;
}

/**
 * Requête de changement de statut
 */
export interface ChangerStatutRequest {
  statut: StatutIntervention;
  commentaire?: string;
}

/**
 * Filtres pour la liste des interventions
 */
export interface InterventionFilters {
  statut?: StatutIntervention;
  priorite?: PrioriteIntervention;
  technicienId?: string;
  equipementId?: string;
  dateDebutFrom?: string;
  dateDebutTo?: string;
  search?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  page?: number;
  size?: number;
}

/**
 * Événement calendrier pour FullCalendar
 */
export interface InterventionCalendrier {
  id: string;
  title: string;
  start: string;
  end?: string;
  color: string;
  extendedProps: {
    statut: StatutIntervention;
    priorite: PrioriteIntervention;
    technicien?: string;
    equipement: string;
  };
}
