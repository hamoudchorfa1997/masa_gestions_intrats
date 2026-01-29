import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { ICampaign } from "@/models";

export const campagneService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<ICampaign>>(
      "/campagnes",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<ICampaign>(`/campagnes/${id}`);
    return data;
  },

  create: async (campaign: Partial<ICampaign>) => {
    const { data } = await apiClient.post<ICampaign>("/campagnes", campaign);
    return data;
  },

  update: async (id: string, campaign: Partial<ICampaign>) => {
    const { data } = await apiClient.put<ICampaign>(
      `/campagnes/${id}`,
      campaign,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/campagnes/${id}`,
    );
    return data;
  },

  getBeneficiaires: async (id: string) => {
    const { data } = await apiClient.get(`/campagnes/${id}/beneficiaire`);
    return data;
  },
};
