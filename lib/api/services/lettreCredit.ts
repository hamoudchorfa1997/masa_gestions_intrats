import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { ILetterOfCredit } from "@/models/LetterOfCredit";

export const lettreCreditService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<ILetterOfCredit>>(
      "/lettre-credit",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<ILetterOfCredit>(
      `/lettre-credit/${id}`,
    );
    return data;
  },

  create: async (lettreCredit: ILetterOfCredit) => {
    const { data } = await apiClient.post<ILetterOfCredit>(
      "/lettre-credit",
      lettreCredit,
    );
    return data;
  },

  update: async (id: string, lettreCredit: Partial<ILetterOfCredit>) => {
    const { data } = await apiClient.put<ILetterOfCredit>(
      `/lettre-credit/${id}`,
      lettreCredit,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/lettre-credit/${id}`,
    );
    return data;
  },

  changeStatus: async (id: string, newStatus: string, notes?: string) => {
    const { data } = await apiClient.post<ILetterOfCredit>(
      `/lettre-credit/${id}/change-status`,
      { newStatus, notes },
    );
    return data;
  },
};
