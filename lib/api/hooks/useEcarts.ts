import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ecartsService,
  IEcart,
  EcartsFilters,
  JustificationPayload,
  StockAdjustmentPayload,
} from "../services/ecarts";

/**
 * Hook to fetch list of ecarts with filters and pagination
 */
export const useEcarts = (filters?: EcartsFilters) => {
  return useQuery({
    queryKey: ["ecarts", filters],
    queryFn: () => ecartsService.getList(filters),
  });
};

/**
 * Hook to fetch a single ecart by ID
 */
export const useEcartById = (id: string) => {
  return useQuery({
    queryKey: ["ecarts", id],
    queryFn: () => ecartsService.getById(id),
    enabled: !!id,
  });
};

/**
 * Hook to submit justification for an ecart
 */
export const useAddJustification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: JustificationPayload) =>
      ecartsService.addJustification(payload),
    onSuccess: (_, variables) => {
      // Invalidate ecarts list and specific ecart
      queryClient.invalidateQueries({ queryKey: ["ecarts"] });
      queryClient.invalidateQueries({
        queryKey: ["ecarts", variables.ecartId],
      });
    },
  });
};

/**
 * Hook to adjust stock for an ecart
 */
export const useAdjustStock = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: StockAdjustmentPayload) =>
      ecartsService.adjustStock(payload),
    onSuccess: (_, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["ecarts"] });
      queryClient.invalidateQueries({
        queryKey: ["ecarts", variables.ecartId],
      });
      queryClient.invalidateQueries({ queryKey: ["stock-movements"] });
    },
  });
};

/**
 * Hook to validate an ecart
 */
export const useValidateEcart = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ecartId: string) => ecartsService.validate(ecartId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ecarts"] });
    },
  });
};

/**
 * Hook to reject an ecart
 */
export const useRejectEcart = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: { ecartId: string; reason: string }) =>
      ecartsService.reject(variables.ecartId, variables.reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ecarts"] });
    },
  });
};

/**
 * Hook to resolve an ecart
 */
export const useResolveEcart = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ecartId: string) => ecartsService.resolve(ecartId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ecarts"] });
    },
  });
};

/**
 * Hook to fetch available stock lots for stock adjustment
 */
export const useAvailableLots = (params?: {
  productId?: string;
  entrepotId?: string;
}) => {
  return useQuery({
    queryKey: ["available-lots", params],
    queryFn: () => ecartsService.getAvailableLots(params),
  });
};

/**
 * Hook to fetch stock movements for an ecart
 */
export const useEcartStockMovements = (ecartId: string) => {
  return useQuery({
    queryKey: ["ecart-stock-movements", ecartId],
    queryFn: () => ecartsService.getStockMovements(ecartId),
    enabled: !!ecartId,
  });
};

/**
 * Hook to fetch ecart statistics
 */
export const useEcartsStats = () => {
  return useQuery({
    queryKey: ["ecarts-stats"],
    queryFn: () => ecartsService.getStats(),
  });
};
