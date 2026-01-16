import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IFournisseur } from "@/models";

export const fournisseurService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IFournisseur>>(
      "/fournisseurs",
      { params }
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IFournisseur>(`/fournisseurs/${id}`);
    return data;
  },

  create: async (fournisseur: Partial<IFournisseur>) => {
    const { data } = await apiClient.post<IFournisseur>(
      "/fournisseurs",
      fournisseur
    );
    return data;
  },

  update: async (id: string, fournisseur: Partial<IFournisseur>) => {
    const { data } = await apiClient.put<IFournisseur>(
      `/fournisseurs/${id}`,
      fournisseur
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/fournisseurs/${id}`
    );
    return data;
  },
};
