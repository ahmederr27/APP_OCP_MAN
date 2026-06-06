// Types pour la gestion du stock de pièces de rechange
import type { Fournisseur } from './fournisseur';

/**
 * Types de mouvement de stock
 */
export enum TypeMouvement {
  ENTREE = 'ENTREE',
  SORTIE = 'SORTIE',
}

/**
 * Libellés français des types de mouvement
 */
export const TypeMouvementLabels: Record<TypeMouvement, string> = {
  [TypeMouvement.ENTREE]: 'Entrée',
  [TypeMouvement.SORTIE]: 'Sortie',
};

/**
 * Entité pièce de rechange
 */
export interface PieceRechange {
  id: string;
  reference: string;
  designation: string;
  categorie: string;
  quantiteStock: number;
  seuilMinimum: number;
  unite: string;
  prixUnitaire: number;
  fournisseur?: Fournisseur;
  image?: string;
  createdAt: string;
  updatedAt: string;
  // Champ calculé : vrai si le stock est critique
  stockCritique?: boolean;
}

/**
 * Entité mouvement de stock
 */
export interface MouvementStock {
  id: string;
  piece: PieceRechange;
  type: TypeMouvement;
  quantite: number;
  motif: string;
  interventionId?: string;
  utilisateur: {
    id: string;
    nom: string;
    prenom: string;
  };
  dateMouvement: string;
}

/**
 * Requête d'entrée ou sortie de stock
 */
export interface MouvementRequest {
  pieceId: string;
  quantite: number;
  motif: string;
  interventionId?: string;
}

/**
 * Requête de création d'une pièce de rechange
 */
export interface CreatePieceRequest {
  reference: string;
  designation: string;
  categorie: string;
  quantiteStock: number;
  seuilMinimum: number;
  unite: string;
  prixUnitaire: number;
  fournisseurId?: string;
}

/**
 * Requête de mise à jour d'une pièce
 */
export type UpdatePieceRequest = Partial<CreatePieceRequest>;

/**
 * Alerte de stock critique
 */
export interface AlerteStock {
  pieceId: string;
  reference: string;
  designation: string;
  quantiteStock: number;
  seuilMinimum: number;
  manquant: number;
}

/**
 * Filtres pour la liste des pièces
 */
export interface StockFilters {
  categorie?: string;
  stockCritique?: boolean;
  fournisseurId?: string;
  search?: string;
  page?: number;
  size?: number;
}

/**
 * Catégories de pièces disponibles
 */
export const CATEGORIES_PIECES = [
  'Roulement',
  'Joint',
  'Courroie',
  'Filtre',
  'Garniture mécanique',
  'Tôle de blindage',
  'Visserie',
  'Électronique',
  'Hydraulique',
  'Autre',
] as const;
