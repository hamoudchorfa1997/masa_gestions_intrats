import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fournisseurService } from "../services/fournisseur";
import { PaginationParams } from "@/types/api";
import { IFournisseur } from "@/models";

// Query keys
export const fournisseurKeys = {
  all: ["fournisseurs"] as const,
  lists: () => [...fournisseurKeys.all, "list"] as const,
  list: (params?: PaginationParams) =>
    [...fournisseurKeys.lists(), params] as const,
  details: () => [...fournisseurKeys.all, "detail"] as const,
  detail: (id: string) => [...fournisseurKeys.details(), id] as const,
};

// Get all fournisseurs
export const useFournisseurs = (params?: PaginationParams) => {
  return useQuery({
    queryKey: fournisseurKeys.list(params),
    queryFn: () => fournisseurService.getAll(params),
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data
  });
};

// Get single fournisseur
export const useFournisseur = (id: string) => {
  return useQuery({
    queryKey: fournisseurKeys.detail(id),
    queryFn: () => fournisseurService.getById(id),
    enabled: !!id,
  });
};

// Create fournisseur
export const useCreateFournisseur = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (fournisseur: Partial<IFournisseur>) =>
      fournisseurService.create(fournisseur),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: fournisseurKeys.lists(),
      });
    },
  });
};

// Update fournisseur
export const useUpdateFournisseur = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<IFournisseur> }) =>
      fournisseurService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: fournisseurKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: fournisseurKeys.detail(variables.id),
      });
    },
  });
};

// Delete fournisseur
export const useDeleteFournisseur = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => fournisseurService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: fournisseurKeys.lists(),
      });
    },
  });
};
