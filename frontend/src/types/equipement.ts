// Types pour la gestion des équipements industriels

/**
 * Statuts possibles d'un équipement
 */
export enum StatutEquipement {
  ACTIF = 'ACTIF',
  EN_PANNE = 'EN_PANNE',
  MAINTENANCE = 'MAINTENANCE',
}

/**
 * Libellés français des statuts
 */
export const StatutEquipementLabels: Record<StatutEquipement, string> = {
  [StatutEquipement.ACTIF]: 'Actif',
  [StatutEquipement.EN_PANNE]: 'En panne',
  [StatutEquipement.MAINTENANCE]: 'En maintenance',
};

/**
 * Entité équipement complète
 */
export interface Equipement {
  id: string;
  nom: string;
  reference: string;
  categorie: string;
  localisation: string;
  statut: StatutEquipement;
  marque?: string;
  modele?: string;
  dateInstallation?: string;
  image?: string;
  qrCode?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Requête de création d'un équipement
 */
export interface CreateEquipementRequest {
  nom: string;
  reference: string;
  categorie: string;
  localisation: string;
  statut: StatutEquipement;
  marque?: string;
  modele?: string;
  dateInstallation?: string;
}

/**
 * Requête de mise à jour d'un équipement
 */
export type UpdateEquipementRequest = Partial<CreateEquipementRequest>;

/**
 * Entrée d'historique de panne
 */
export interface HistoriquePanne {
  id: string;
  equipementId: string;
  dateDebut: string;
  dateFin?: string;
  description: string;
  interventionId?: string;
}

/**
 * Filtres pour la liste des équipements
 */
export interface EquipementFilters {
  statut?: StatutEquipement;
  categorie?: string;
  localisation?: string;
  search?: string;
  page?: number;
  size?: number;
}

/**
 * Catégories d'équipements disponibles dans la laverie
 */
export const CATEGORIES_EQUIPEMENTS = [
  'Convoyeur',
  'Pompe centrifuge',
  'Crible vibrant',
  'Hydrocyclone',
  'Filtre presse',
  'Agitateur',
  'Compresseur',
  'Moteur électrique',
  'Autre',
] as const;

export type CategorieEquipement = (typeof CATEGORIES_EQUIPEMENTS)[number];
