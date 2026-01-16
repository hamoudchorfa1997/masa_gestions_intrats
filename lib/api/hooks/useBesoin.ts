import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { besoinService } from "../services/besoin";
import { PaginationParams } from "@/types/api";
import { IBesoin } from "@/models";

interface BesoinParams extends PaginationParams {
  status?: string;
}

// Query keys
export const besoinKeys = {
  all: ["besoins"] as const,
  lists: () => [...besoinKeys.all, "list"] as const,
  list: (params?: BesoinParams) => [...besoinKeys.lists(), params] as const,
  details: () => [...besoinKeys.all, "detail"] as const,
  detail: (id: string) => [...besoinKeys.details(), id] as const,
};

// Get all besoins
export const useBesoins = (params?: BesoinParams) => {
  return useQuery({
    queryKey: besoinKeys.list(params),
    queryFn: () => besoinService.getAll(params),
    placeholderData: (previousData) => previousData,
  });
};

// Get single besoin
export const useBesoin = (id: string) => {
  return useQuery({
    queryKey: besoinKeys.detail(id),
    queryFn: () => besoinService.getById(id),
    enabled: !!id,
  });
};

// Create besoin
export const useCreateBesoin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (besoin: Partial<IBesoin>) => besoinService.create(besoin),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: besoinKeys.lists(),
      });
    },
  });
};

// Update besoin
export const useUpdateBesoin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<IBesoin> }) =>
      besoinService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: besoinKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: besoinKeys.detail(variables.id),
      });
    },
  });
};

// Delete besoin
export const useDeleteBesoin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => besoinService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: besoinKeys.lists(),
      });
    },
  });
};
