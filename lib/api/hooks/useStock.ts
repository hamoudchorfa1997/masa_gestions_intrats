import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { stockService, IEntrepotWithStocks } from "../services/stock";
import { PaginationParams } from "@/types/api";
import { IStock } from "@/models";
import { IStockMovement } from "@/models/StockMovement";
// Query keys
export const stockKeys = {
  all: ["stocks"] as const,
  lists: () => [...stockKeys.all, "list"] as const,
  list: (params?: PaginationParams) => [...stockKeys.lists(), params] as const,
  details: () => [...stockKeys.all, "detail"] as const,
  detail: (id: string) => [...stockKeys.details(), id] as const,
};

// Get all stocks
export const useStocks = (params?: PaginationParams) => {
  return useQuery({
    queryKey: stockKeys.list(params),
    queryFn: () => stockService.getAll(params),
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data
  });
};

// Get single stock
export const useStock = (id: string) => {
  return useQuery({
    queryKey: stockKeys.detail(id),
    queryFn: () => stockService.getById(id),
    enabled: !!id,
  });
};

// Create stock
export const useMoveStock = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (stockMovement: IStockMovement) =>
      stockService.moveStock(stockMovement),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: stockKeys.lists(),
      });
    },
  });
};

// Update stock
export const useUpdateStock = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<IStock> }) =>
      stockService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: stockKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: stockKeys.detail(variables.id),
      });
    },
  });
};

// Delete stock
export const useDeleteStock = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => stockService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: stockKeys.lists(),
      });
    },
  });
};
