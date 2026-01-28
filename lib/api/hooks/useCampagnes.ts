import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { campagneService } from "../services/campagnes";
import { PaginationParams } from "@/types/api";
import { ICampaign } from "@/models";

// Query keys
export const campagneKeys = {
  all: ["campagnes"] as const,
  lists: () => [...campagneKeys.all, "list"] as const,
  list: (params?: PaginationParams) =>
    [...campagneKeys.lists(), params] as const,
  details: () => [...campagneKeys.all, "detail"] as const,
  detail: (id: string) => [...campagneKeys.details(), id] as const,
};

// Get all products
export const useCampagnes = (params?: PaginationParams) => {
  return useQuery({
    queryKey: campagneKeys.list(params),
    queryFn: () => campagneService.getAll(params),
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data
  });
};

// Get single campagne
export const useCampagne = (id: string) => {
  return useQuery({
    queryKey: campagneKeys.detail(id),
    queryFn: () => campagneService.getById(id),
    enabled: !!id,
  });
};

// Create campagne
export const useCreateCampagne = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (campagne: Partial<ICampaign>) =>
      campagneService.create(campagne),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: campagneKeys.lists(),
      });
    },
  });
};

// Update campagne
export const useUpdateCampagne = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ICampaign> }) =>
      campagneService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: campagneKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: campagneKeys.detail(variables.id),
      });
    },
  });
};

// Delete campagne
export const useDeleteCampagne = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => campagneService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: campagneKeys.lists(),
      });
    },
  });
};

// Get beneficiaires for a campaign
export const useCampagneBeneficiaires = (id: string) => {
  return useQuery({
    queryKey: [...campagneKeys.detail(id), "beneficiaires"] as const,
    queryFn: () => campagneService.getBeneficiaires(id),
    enabled: !!id,
  });
};
