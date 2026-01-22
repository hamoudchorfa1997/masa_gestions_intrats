import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IReception } from "@/models";

export const receptionsService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IReception>>(
      "receptions",
      { params }
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IReception>(`receptions/${id}`);
    return data;
  },

  create: async (reception: Partial<IReception & any>) => {
    const { data } = await apiClient.post<IReception>(
      "receptions",
      reception
    );
    return data;
  },

  update: async (id: string, reception: Partial<IReception>) => {
    const { data } = await apiClient.put<IReception>(
      `receptions/${id}`,
      reception
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `receptions/${id}`
    );
    return data;
  },
};
