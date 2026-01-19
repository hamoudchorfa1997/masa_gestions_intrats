import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IProduct } from "@/models";

export const campagneService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<ICampagne>>(
      "/campagnes",
      { params }
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IProduct>(`/products/${id}`);
    return data;
  },

  create: async (product: Partial<IProduct>) => {
    const { data } = await apiClient.post<IProduct>("/products", product);
    return data;
  },

  update: async (id: string, product: Partial<IProduct>) => {
    const { data } = await apiClient.put<IProduct>(`/products/${id}`, product);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/products/${id}`
    );
    return data;
  },
};
