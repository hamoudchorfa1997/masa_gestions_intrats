import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { approvisionnementService } from "../services/approvisionnement";
import { PaginationParams } from "@/types/api";
import { IApprovisionnement } from "@/models";

// Query keys
export const approvisionnementKeys = {
  all: ["approvisionnements"] as const,
  lists: () => [...approvisionnementKeys.all, "list"] as const,
  list: (params?: PaginationParams) =>
    [...approvisionnementKeys.lists(), params] as const,
  details: () => [...approvisionnementKeys.all, "detail"] as const,
  detail: (id: string) => [...approvisionnementKeys.details(), id] as const,
};

// Get all approvisionnements
export const useApprovisionnements = (params?: PaginationParams) => {
  return useQuery({
    queryKey: approvisionnementKeys.list(params),
    queryFn: () => approvisionnementService.getAll(params),
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data
  });
};

// Get single approvisionnement
export const useApprovisionnement = (id: string) => {
  return useQuery({
    queryKey: approvisionnementKeys.detail(id),
    queryFn: () => approvisionnementService.getById(id),
    enabled: !!id,
  });
};

// Create approvisionnement
export const useCreateApprovisionnement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (approvisionnement: Partial<IApprovisionnement>) =>
      approvisionnementService.create(approvisionnement),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: approvisionnementKeys.lists(),
      });
    },
  });
};

// Update approvisionnement
export const useUpdateApprovisionnement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<IApprovisionnement>;
    }) => approvisionnementService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: approvisionnementKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: approvisionnementKeys.detail(variables.id),
      });
    },
  });
};

// Delete approvisionnement
export const useDeleteApprovisionnement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => approvisionnementService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: approvisionnementKeys.lists(),
      });
    },
  });
};
