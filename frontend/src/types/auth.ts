// Types pour l'authentification et la gestion des utilisateurs

/**
 * Rôles disponibles dans l'application
 */
export enum Role {
  ADMIN = 'ADMIN',
  RESPONSABLE = 'RESPONSABLE',
  INGENIEUR = 'INGENIEUR',
  TECHNICIEN = 'TECHNICIEN',
}

/**
 * Libellés français des rôles
 */
export const RoleLabels: Record<Role, string> = {
  [Role.ADMIN]: 'Administrateur',
  [Role.RESPONSABLE]: 'Responsable',
  [Role.INGENIEUR]: 'Ingénieur',
  [Role.TECHNICIEN]: 'Technicien',
};

/**
 * Entité utilisateur
 */
export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
  telephone?: string;
  avatar?: string;
  actif: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Requête de connexion
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Réponse de connexion avec tokens JWT
 */
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn?: number;
  user: User;
}

/**
 * Requête de rafraîchissement du token
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * Réponse du rafraîchissement du token
 */
export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}
