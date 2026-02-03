import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IBeneficiaire } from "@/models";

export const beneficiairesService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IBeneficiaire>>(
      "beneficiaires",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IBeneficiaire>(`beneficiaires/${id}`);
    return data;
  },

  create: async (beneficiaire: Partial<IBeneficiaire & any>) => {
    const { data } = await apiClient.post<IBeneficiaire>(
      "beneficiaires",
      beneficiaire,
    );
    return data;
  },

  update: async (id: string, beneficiaire: Partial<IBeneficiaire>) => {
    // Update BeneficiaireCampaign record (updates beneficiary in campaign)
    const { data } = await apiClient.put<IBeneficiaire>(
      `campagnes/beneficiaire/${id}`,
      beneficiaire,
    );
    return data;
  },

  delete: async (id: string) => {
    // Delete BeneficiaireCampaign record (removes beneficiary from campaign)
    const { data } = await apiClient.delete<{ message: string }>(
      `campagnes/beneficiaire/${id}`,
    );
    return data;
  },
};
