import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IEntrepot } from "@/models";

export const entrepotService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IEntrepot>>(
      "/entrepots",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IEntrepot>(`/entrepots/${id}`);
    return data;
  },

  create: async (entrepot: Partial<IEntrepot>) => {
    const { data } = await apiClient.post<IEntrepot>("/entrepots", entrepot);
    return data;
  },

  update: async (id: string, entrepot: Partial<IEntrepot>) => {
    const { data } = await apiClient.put<IEntrepot>(
      `/entrepots/${id}`,
      entrepot,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/entrepots/${id}`,
    );
    return data;
  },
};
