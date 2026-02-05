import { useQuery } from "@tanstack/react-query";
import { lotsService, IAvailableLot, ILotTraceability } from "../services/lots";

// Query keys for React Query
export const lotsKeys = {
  all: ["lots"] as const,
  availableLots: () => [...lotsKeys.all, "available"] as const,
  availableLot: (productId?: string, entrepotId?: string) =>
    [...lotsKeys.availableLots(), productId, entrepotId] as const,
  allLots: () => [...lotsKeys.all, "all"] as const,
  traceability: () => [...lotsKeys.all, "traceability"] as const,
  trace: (lotId?: string) => [...lotsKeys.traceability(), lotId] as const,
  lineage: () => [...lotsKeys.all, "lineage"] as const,
  productLineage: (productId?: string, entrepotId?: string) =>
    [...lotsKeys.lineage(), productId, entrepotId] as const,
  receptionLots: () => [...lotsKeys.all, "reception"] as const,
  receptionLot: (receptionId?: string) =>
    [...lotsKeys.receptionLots(), receptionId] as const,
  lotSales: () => [...lotsKeys.all, "sales"] as const,
  sales: (lotId?: string) => [...lotsKeys.lotSales(), lotId] as const,
};

/**
 * Fetch available lots for a product in a specific warehouse
 */
export function useAvailableLots(
  productId?: string,
  entrepotId?: string,
  enabled: boolean = true,
) {
  return useQuery({
    queryKey: lotsKeys.availableLot(productId, entrepotId),
    queryFn: () => {
      if (!productId || !entrepotId) return [];
      return lotsService.getAvailableLots(productId, entrepotId);
    },
    enabled: enabled && !!productId && !!entrepotId,
  });
}

/**
 * Fetch all lots in all warehouses
 */
export function useAllLots(enabled: boolean = true) {
  return useQuery({
    queryKey: lotsKeys.allLots(),
    queryFn: () => lotsService.getAllLots(),
    enabled,
  });
}

/**
 * Fetch lot traceability (origin + sales)
 */
export function useLotTraceability(lotId?: string, enabled: boolean = true) {
  return useQuery({
    queryKey: lotsKeys.trace(lotId),
    queryFn: () => {
      if (!lotId) return null;
      return lotsService.getLotTraceability(lotId);
    },
    enabled: enabled && !!lotId,
  });
}

/**
 * Fetch all lots for a product in a warehouse
 */
export function useProductLineage(
  productId?: string,
  entrepotId?: string,
  enabled: boolean = true,
) {
  return useQuery({
    queryKey: lotsKeys.productLineage(productId, entrepotId),
    queryFn: () => {
      if (!productId) return null;
      return lotsService.getProductLineage(productId, entrepotId);
    },
    enabled: enabled && !!productId,
  });
}

/**
 * Fetch created lots from a reception
 */
export function useReceptionLots(
  receptionId?: string,
  enabled: boolean = true,
) {
  return useQuery({
    queryKey: lotsKeys.receptionLot(receptionId),
    queryFn: () => {
      if (!receptionId) return [];
      return lotsService.getReceptionLots(receptionId);
    },
    enabled: enabled && !!receptionId,
  });
}

/**
 * Fetch all sales from a specific lot
 */
export function useLotSales(lotId?: string, enabled: boolean = true) {
  return useQuery({
    queryKey: lotsKeys.sales(lotId),
    queryFn: () => {
      if (!lotId) return null;
      return lotsService.getLotSales(lotId);
    },
    enabled: enabled && !!lotId,
  });
}

// Export service types
export type { IAvailableLot, ILotTraceability };
