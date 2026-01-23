import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IUser } from "@/models";

export const utilisateurService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IUser>>("/users", {
      params,
    });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IUser>(`/users/${id}`);
    return data;
  },

  create: async (utilisateur: Partial<IUser>) => {
    const { data } = await apiClient.post<IUser>("/users", utilisateur);
    return data;
  },

  update: async (id: string, utilisateur: Partial<IUser>) => {
    const { data } = await apiClient.put<IUser>(`/users/${id}`, utilisateur);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/users/${id}`,
    );
    return data;
  },
};
