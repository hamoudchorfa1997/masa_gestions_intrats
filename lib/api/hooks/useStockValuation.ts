import { useQuery, UseQueryResult } from "@tanstack/react-query";
import stockValuationService, {
  IStockValuationResponse,
  IWarehouseValuation,
  IProductValuation,
} from "../services/stockValuation";

// Hook to get global stock valuation for all warehouses
export const useGlobalStockValuation = (): UseQueryResult<
  IStockValuationResponse,
  Error
> => {
  return useQuery({
    queryKey: ["stockValuation", "global"],
    queryFn: () => stockValuationService.getGlobalValuation(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook to get stock valuation for a specific warehouse
export const useWarehouseStockValuation = (
  entrepotId: string | undefined,
): UseQueryResult<IWarehouseValuation, Error> => {
  return useQuery({
    queryKey: ["stockValuation", "warehouse", entrepotId],
    queryFn: () => stockValuationService.getWarehouseValuation(entrepotId!),
    enabled: !!entrepotId,
    staleTime: 5 * 60 * 1000,
  });
};

// Hook to get stock valuation for a specific product in a warehouse
export const useProductStockValuation = (
  entrepotId: string | undefined,
  productId: string | undefined,
): UseQueryResult<IProductValuation, Error> => {
  return useQuery({
    queryKey: ["stockValuation", "product", entrepotId, productId],
    queryFn: () =>
      stockValuationService.getProductValuation(entrepotId!, productId!),
    enabled: !!entrepotId && !!productId,
    staleTime: 5 * 60 * 1000,
  });
};
