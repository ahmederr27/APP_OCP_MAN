// Types pour la gestion des fournisseurs

/**
 * Entité fournisseur
 */
export interface Fournisseur {
  id: string;
  nom: string;
  contact?: string;
  email?: string;
  telephone?: string;
  adresse?: string;
  pays?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Requête de création d'un fournisseur
 */
export interface CreateFournisseurRequest {
  nom: string;
  contact?: string;
  email?: string;
  telephone?: string;
  adresse?: string;
  pays?: string;
}

/**
 * Requête de mise à jour d'un fournisseur
 */
export type UpdateFournisseurRequest = Partial<CreateFournisseurRequest>;
