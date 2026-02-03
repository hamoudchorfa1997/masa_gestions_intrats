import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IProduct } from "@/models";

export const productService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IProduct>>(
      "/settings/products",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IProduct>(`/settings/products/${id}`);
    return data;
  },

  create: async (product: Partial<IProduct>) => {
    const { data } = await apiClient.post<IProduct>(
      "/settings/products",
      product,
    );
    return data;
  },

  update: async (id: string, product: Partial<IProduct>) => {
    const { data } = await apiClient.put<IProduct>(
      `/settings/products/${id}`,
      product,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/settings/products/${id}`,
    );
    return data;
  },
};
