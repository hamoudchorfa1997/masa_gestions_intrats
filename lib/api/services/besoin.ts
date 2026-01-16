import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IBesoin } from "@/models";

interface BesoinParams extends PaginationParams {
  status?: string;
}

export const besoinService = {
  getAll: async (params?: BesoinParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IBesoin>>(
      "/besoins",
      { params }
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IBesoin>(`/besoins/${id}`);
    return data;
  },

  create: async (besoin: Partial<IBesoin>) => {
    const { data } = await apiClient.post<IBesoin>("/besoins", besoin);
    return data;
  },

  update: async (id: string, besoin: Partial<IBesoin>) => {
    const { data } = await apiClient.put<IBesoin>(`/besoins/${id}`, besoin);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/besoins/${id}`
    );
    return data;
  },
};
