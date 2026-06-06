// API d'authentification
import axiosInstance from './axios';
import type { ApiResponse } from '@/types/common';
import type {
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  User,
} from '@/types/auth';

/**
 * Connexion de l'utilisateur
 */
export const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
  const response = await axiosInstance.post<ApiResponse<LoginResponse>>(
    '/auth/login',
    credentials,
  );
  return response.data.data;
};

/**
 * Déconnexion de l'utilisateur
 */
export const logout = async (): Promise<void> => {
  await axiosInstance.post('/auth/logout');
};

/**
 * Rafraîchissement du token JWT
 */
export const refreshToken = async (request: RefreshTokenRequest): Promise<RefreshTokenResponse> => {
  const response = await axiosInstance.post<ApiResponse<RefreshTokenResponse>>(
    '/auth/refresh',
    request,
  );
  return response.data.data;
};

/**
 * Récupération du profil de l'utilisateur connecté
 */
export const getMe = async (): Promise<User> => {
  const response = await axiosInstance.get<ApiResponse<User>>('/auth/me');
  return response.data.data;
};
