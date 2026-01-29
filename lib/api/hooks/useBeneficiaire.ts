import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { approvisionnementService } from "../services/approvisionnement";
import { PaginationParams } from "@/types/api";
import { IBeneficiaire } from "@/models";
import { beneficiairesService } from "../services/beneficiaire";
import { campagneKeys } from "./useCampagnes";

// Query keys
export const beneficiaireKeys = {
  all: ["beneficiaires"] as const,
  lists: () => [...beneficiaireKeys.all, "list"] as const,
  list: (params?: PaginationParams) =>
    [...beneficiaireKeys.lists(), params] as const,
  details: () => [...beneficiaireKeys.all, "detail"] as const,
  detail: (id: string) => [...beneficiaireKeys.details(), id] as const,
};

// Get all approvisionnements
export const useBeneficiaires = (params?: PaginationParams) => {
  return useQuery({
    queryKey: beneficiaireKeys.list(params),
    queryFn: () => beneficiairesService.getAll(params),
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data
  });
};

// Get single approvisionnement
export const useBeneficiaire = (id: string) => {
  return useQuery({
    queryKey: beneficiaireKeys.detail(id),
    queryFn: () => approvisionnementService.getById(id),
    enabled: !!id,
  });
};

// Create approvisionnement
export const useCreateBeneficiaire = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (beneficiaire: Partial<IBeneficiaire & any>) =>
      beneficiairesService.create(beneficiaire),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: beneficiaireKeys.lists(),
      });
    },
  });
};

// Update beneficiaire in campaign
export const useUpdateBeneficiaire = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<IBeneficiaire>;
    }) => beneficiairesService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: beneficiaireKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: beneficiaireKeys.detail(variables.id),
      });
      queryClient.invalidateQueries({
        queryKey: campagneKeys.all,
      });
    },
  });
};

// Delete beneficiaire from campaign
export const useDeleteBeneficiaire = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => beneficiairesService.delete(id),
    onSuccess: () => {
      // Invalidate both beneficiaires list and campaign beneficiaires
      queryClient.invalidateQueries({
        queryKey: beneficiaireKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: campagneKeys.all,
      });
    },
  });
};
