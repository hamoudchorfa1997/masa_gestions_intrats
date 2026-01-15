import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { beneficiaireService } from "../services/beneficiaire";
import { PaginationParams } from "@/types/api";
import { IBeneficiaire } from "@/models";

// Query keys
export const beneficiaireKeys = {
  all: ["beneficiaires"] as const,
  lists: () => [...beneficiaireKeys.all, "list"] as const,
  list: (params?: PaginationParams) =>
    [...beneficiaireKeys.lists(), params] as const,
  details: () => [...beneficiaireKeys.all, "detail"] as const,
  detail: (id: string) => [...beneficiaireKeys.details(), id] as const,
};

// Get all beneficiaires
export const useBeneficiaires = (params?: PaginationParams) => {
  return useQuery({
    queryKey: beneficiaireKeys.list(params),
    queryFn: () => beneficiaireService.getAll(params),
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data
  });
};

// Get single beneficiaire
export const useBeneficiaire = (id: string) => {
  return useQuery({
    queryKey: beneficiaireKeys.detail(id),
    queryFn: () => beneficiaireService.getById(id),
    enabled: !!id,
  });
};

// Create beneficiaire
export const useCreateBeneficiaire = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (beneficiaire: Partial<IBeneficiaire>) =>
      beneficiaireService.create(beneficiaire),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: beneficiaireKeys.lists(),
      });
    },
  });
};

// Update beneficiaire
export const useUpdateBeneficiaire = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<IBeneficiaire>;
    }) => beneficiaireService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: beneficiaireKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: beneficiaireKeys.detail(variables.id),
      });
    },
  });
};

// Delete beneficiaire
export const useDeleteBeneficiaire = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => beneficiaireService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: beneficiaireKeys.lists(),
      });
    },
  });
};
