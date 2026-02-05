import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IUser, IUserPopulated } from "@/models/User";

export const utilisateurService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IUser>>(
      "/utilisateurs",
      {
        params,
      },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IUserPopulated>(`/utilisateurs/${id}`);
    return data;
  },

  create: async (utilisateur: Partial<IUser>) => {
    const { data } = await apiClient.post<IUser>("/utilisateurs", utilisateur);
    return data;
  },

  update: async (id: string, utilisateur: Partial<IUser>) => {
    const { data } = await apiClient.put<IUser>(
      `/utilisateurs/${id}`,
      utilisateur,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/utilisateurs/${id}`,
    );
    return data;
  },

  requestPasswordReset: async (userId: string) => {
    const { data } = await apiClient.post<{
      message: string;
      resetLink?: string;
    }>("/utilisateurs/request-password-reset", {
      userId,
    });
    return data;
  },

  verifyResetToken: async (token: string) => {
    const { data } = await apiClient.get("/utilisateurs/verify-reset-token", {
      params: { token },
    });
    return data;
  },

  resetPassword: async (
    token: string,
    password: string,
    passwordConfirmation: string,
  ) => {
    const { data } = await apiClient.post<{ message: string }>(
      "/utilisateurs/verify-reset-token",
      {
        token,
        password,
        passwordConfirmation,
      },
    );
    return data;
  },
};
