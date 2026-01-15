import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IProduct } from "@/models";

export const productService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IProduct>>(
      "/administration/settings/products",
      { params }
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IProduct>(
      `/administration/settings/products/${id}`
    );
    return data;
  },

  create: async (product: Partial<IProduct>) => {
    const { data } = await apiClient.post<IProduct>(
      "/administration/settings/products",
      product
    );
    return data;
  },

  update: async (
    id: string,
    product: Partial<IProduct>
  ) => {
    const { data } = await apiClient.put<IProduct>(
      `/administration/settings/products/${id}`,
      product
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/administration/settings/products/${id}`
    );
    return data;
  },
};