import { useQuery, useMutation } from "@tanstack/react-query";
import { LotLineageNode } from "@/lib/lot-lineage";

export interface LotHistoryTimeline {
  event: "CREATED" | "MOVED" | "MODIFIED";
  type: string;
  timestamp: Date;
  quantity?: {
    previous: number;
    affected: number;
    new: number;
  };
  reason?: string;
  details?: Record<string, any>;
  createdBy?: any;
  from?: any;
  to?: any;
  sourceType?: string;
}

export interface LotHistoryResponse {
  success: boolean;
  lot: {
    _id: string;
    lotId: string;
    product: any;
    entrepot: any;
    currentQuantity: number;
    qualityStatus?: string;
    expirationDate?: Date;
    sourceType: string;
  };
  timeline: LotHistoryTimeline[];
  lineage?: LotLineageNode | null; // Lot parentage/lineage tree
  summary: {
    totalEvents: number;
    created: Date;
    lastModified: Date | null;
    currentStatus: "ACTIVE" | "EXHAUSTED";
  };
}

/**
 * Hook to fetch lot history and traceability
 */
export function useLotHistory(lotId: string | null) {
  return useQuery<LotHistoryResponse>({
    queryKey: ["lot-history", lotId],
    queryFn: async () => {
      if (!lotId) throw new Error("Lot ID is required");

      const response = await fetch(
        `/api/stockage-logistique/lot-history/${lotId}`,
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to fetch lot history");
      }

      return response.json();
    },
    enabled: !!lotId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to record a stock operation (RETURN, DAMAGE, LOSS, DISPOSAL)
 */
export function useRecordStockReduction() {
  return useMutation({
    mutationFn: async (params: {
      lotId: string;
      operationType: "RETURN" | "DAMAGE" | "LOSS" | "DISPOSAL";
      quantity: number;
      reason?: string;
      details?: Record<string, any>;
    }) => {
      const response = await fetch(
        "/api/stockage-logistique/operations/reduce",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(params),
        },
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to record operation");
      }

      return response.json();
    },
  });
}

/**
 * Hook to record a stock adjustment
 */
export function useRecordStockAdjustment() {
  return useMutation({
    mutationFn: async (params: {
      lotId: string;
      adjustment: number;
      adjustmentReason: string;
      physicalCount?: number;
      notes?: string;
    }) => {
      const response = await fetch(
        "/api/stockage-logistique/operations/adjustment",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(params),
        },
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to record adjustment");
      }

      return response.json();
    },
  });
}
