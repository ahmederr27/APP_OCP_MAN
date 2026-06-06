// Types communs utilisés dans toute l'application

/**
 * Réponse standardisée de l'API backend
 */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

/**
 * Réponse paginée pour les listes
 */
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

/**
 * Paramètres de pagination pour les requêtes
 */
export interface PaginationParams {
  page?: number;
  size?: number;
  sort?: string;
  direction?: 'asc' | 'desc';
}

/**
 * Options de filtre génériques
 */
export interface FilterParams extends PaginationParams {
  search?: string;
}
