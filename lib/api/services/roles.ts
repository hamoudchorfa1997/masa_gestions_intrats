import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IRole } from "@/models/Role";

export const roleService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IRole> | IRole[]>(
      "/roles",
      {
        params,
      },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IRole>(`/roles/${id}`);
    return data;
  },

  create: async (role: Partial<IRole>) => {
    const { data } = await apiClient.post<IRole>("/roles", role);
    return data;
  },

  update: async (id: string, role: Partial<IRole>) => {
    const { data } = await apiClient.put<IRole>(`/roles/${id}`, role);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/roles/${id}`,
    );
    return data;
  },
};
