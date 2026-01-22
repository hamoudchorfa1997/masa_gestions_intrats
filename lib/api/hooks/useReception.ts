import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { approvisionnementService } from "../services/approvisionnement";
import { PaginationParams } from "@/types/api";
import { IReception } from "@/models";
import { receptionsService } from "../services/reception";

// Query keys
export const receptionKeys = {
  all: ["receptions"] as const,
  lists: () => [...receptionKeys.all, "list"] as const,
  list: (params?: PaginationParams) =>
    [...receptionKeys.lists(), params] as const,
  details: () => [...receptionKeys.all, "detail"] as const,
  detail: (id: string) => [...receptionKeys.details(), id] as const,
};

// Get all approvisionnements
export const useReceptions = (params?: PaginationParams) => {
  return useQuery({
    queryKey: receptionKeys.list(params),
    queryFn: () => receptionsService.getAll(params),
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data
  });
};

// Get single approvisionnement
export const useReception = (id: string) => {
  return useQuery({
    queryKey: receptionKeys.detail(id),
    queryFn: () => approvisionnementService.getById(id),
    enabled: !!id,
  });
};

// Create approvisionnement
export const useCreateReception = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reception: Partial<IReception & any>) =>
      receptionsService.create(reception),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: receptionKeys.lists(),
      });
    },
  });
};

// Update approvisionnement
export const useUpdateReception = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<IReception>;
    }) => receptionsService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: receptionKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: receptionKeys.detail(variables.id),
      });
    },
  });
};

// Delete approvisionnement
export const useDeleteReception = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => approvisionnementService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: receptionKeys.lists(),
      });
    },
  });
};
