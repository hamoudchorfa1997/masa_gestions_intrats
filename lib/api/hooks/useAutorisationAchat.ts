import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../client";
import { campagneKeys } from "./useCampagnes";

// Query keys
export const autorisationAchatKeys = {
  all: ["autorisationAchat"] as const,
  lists: () => [...autorisationAchatKeys.all, "list"] as const,
  details: () => [...autorisationAchatKeys.all, "detail"] as const,
  detail: (id: string) => [...autorisationAchatKeys.details(), id] as const,
  byBeneficiary: (beneficiaireId: string, campaignId: string) =>
    [
      ...autorisationAchatKeys.all,
      "beneficiary",
      beneficiaireId,
      campaignId,
    ] as const,
};

// Service functions
const autorisationAchatService = {
  getById: async (id: string) => {
    const response = await apiClient.get(`/autorisation-achat/${id}`);
    return response.data;
  },

  getByBeneficiary: async (beneficiaireId: string, campaignId: string) => {
    const response = await apiClient.get("/autorisation-achat", {
      params: { beneficiaireId, campaignId },
    });
    return response.data;
  },

  create: async (data: { beneficiaireCampaignId: string }) => {
    const response = await apiClient.post("/autorisation-achat", data);
    return response.data;
  },
};

// Get autorisation by beneficiary and campaign
export const useAutorisationAchat = (
  beneficiaireId: string,
  campaignId: string,
) => {
  return useQuery({
    queryKey: autorisationAchatKeys.byBeneficiary(beneficiaireId, campaignId),
    queryFn: () =>
      autorisationAchatService.getByBeneficiary(beneficiaireId, campaignId),
    enabled: !!beneficiaireId && !!campaignId,
    retry: false, // Don't retry on 404
  });
};

// Get autorisation by ID
export const useAutorisationAchatById = (id: string) => {
  return useQuery({
    queryKey: autorisationAchatKeys.detail(id),
    queryFn: () => autorisationAchatService.getById(id),
    enabled: !!id,
  });
};

// Create/Validate autorisation
export const useValidateBeneficiaire = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (beneficiaireCampaignId: string) =>
      autorisationAchatService.create({ beneficiaireCampaignId }),
    onSuccess: () => {
      // Invalidate autorisation queries
      queryClient.invalidateQueries({
        queryKey: autorisationAchatKeys.all,
      });
      // Invalidate campaign beneficiaries to refresh the list
      queryClient.invalidateQueries({
        queryKey: campagneKeys.all,
      });
    },
  });
};
