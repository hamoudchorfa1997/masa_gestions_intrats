import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { entrepotService } from "../services/entrepots";
import { PaginationParams } from "@/types/api";
import { IEntrepot } from "@/models";

// Query keys
export const entrepotKeys = {
  all: ["entrepots"] as const,
  lists: () => [...entrepotKeys.all, "list"] as const,
  list: (params?: PaginationParams) =>
    [...entrepotKeys.lists(), params] as const,
  details: () => [...entrepotKeys.all, "detail"] as const,
  detail: (id: string) => [...entrepotKeys.details(), id] as const,
};

// Get all entrepots
export const useEntrepots = (params?: PaginationParams) => {
  return useQuery({
    queryKey: entrepotKeys.list(params),
    queryFn: () => entrepotService.getAll(params),
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data
  });
};

// Get single entrepot
export const useEntrepot = (id: string) => {
  return useQuery({
    queryKey: entrepotKeys.detail(id),
    queryFn: () => entrepotService.getById(id),
    enabled: !!id,
  });
};

// Create entrepot
export const useCreateEntrepot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (entrepot: Partial<IEntrepot>) =>
      entrepotService.create(entrepot),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: entrepotKeys.lists(),
      });
    },
  });
};

// Update entrepot
export const useUpdateEntrepot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<IEntrepot> }) =>
      entrepotService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: entrepotKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: entrepotKeys.detail(variables.id),
      });
    },
  });
};

// Delete entrepot
export const useDeleteEntrepot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => entrepotService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: entrepotKeys.lists(),
      });
    },
  });
};
