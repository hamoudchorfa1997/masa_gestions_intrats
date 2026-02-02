import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IStock, IStockMovement } from "@/models";

export interface IEntrepotWithStocks {
  _id: string;
  name: string;
  location: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  stocks: IStock[];
  productsData: any[];
}

export const stockService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<
      PaginatedResponse<IEntrepotWithStocks>
    >("/stockage-logistique", { params });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IEntrepotWithStocks>(
      `/stockage-logistique/${id}`,
    );
    return data;
  },

  moveStock: async (stockMovement: IStockMovement) => {
    const { data } = await apiClient.post<IStock>(
      "/stockage-logistique/move-stock",
      stockMovement,
    );
    return data;
  },

  update: async (id: string, stock: Partial<IStock>) => {
    const { data } = await apiClient.put<IStock>(
      `/stockage-logistique/${id}`,
      stock,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/stockage-logistique/${id}`,
    );
    return data;
  },
};
