import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IApprovisionnement } from "@/models";

export const approvisionnementService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IApprovisionnement>>(
      "/approvisionnements",
      { params }
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IApprovisionnement>(
      `/approvisionnements/${id}`
    );
    return data;
  },

  create: async (approvisionnement: Partial<IApprovisionnement>) => {
    const { data } = await apiClient.post<IApprovisionnement>(
      "/approvisionnements",
      approvisionnement
    );
    return data;
  },

  update: async (
    id: string,
    approvisionnement: Partial<IApprovisionnement>
  ) => {
    const { data } = await apiClient.put<IApprovisionnement>(
      `/approvisionnements/${id}`,
      approvisionnement
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/approvisionnements/${id}`
    );
    return data;
  },
};
