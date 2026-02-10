import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";

export interface IEcart {
  _id: string;
  type: "BL_PV" | "PHYSICAL_SYSTEM" | "SALES_BANKING";
  status: "PENDING" | "JUSTIFIED" | "VALIDATED" | "RESOLVED" | "REJECTED";
  referenceDocumentType: string;
  description: string;
  details?: string;
  expectedValue: number;
  actualValue: number;
  discrepancyValue: number;
  discrepancyPercentage?: number;
  createdBy: { _id: string; fullName: string; email: string };
  validatedBy?: { _id: string; fullName: string };
  productId?: { _id: string; name: string };
  entrepotId?: { _id: string; name: string };
  createdAt: string;
  validatedAt?: string;
  justifications?: Array<{
    _id?: string;
    submittedBy: { _id: string; fullName: string; email: string };
    submittedAt: string;
    reason: string;
    notes?: string;
    supportingDocuments: string[];
  }>;
  stockAdjustment?: {
    type: "DAMAGE" | "RETURN" | "LOSS" | "ADJUSTMENT";
    affectedLots: Array<{
      lotId: string;
      quantity: number;
    }>;
    notes?: string;
    adjustedAt: string;
    adjustedBy: { _id: string; fullName: string };
  };
  statusHistory?: Array<{
    status: string;
    changedBy: { _id: string; fullName: string };
    changedAt: string;
    reason?: string;
  }>;
}

export interface EcartsFilters extends PaginationParams {
  search?: string;
  status?: string;
  type?: string;
}

export interface JustificationPayload {
  ecartId: string;
  reason: string;
  notes?: string;
  supportingDocuments: string[];
}

export interface StockAdjustmentPayload {
  ecartId: string;
  adjustmentType: "DAMAGE" | "RETURN" | "LOSS" | "ADJUSTMENT";
  affectedLots: Array<{
    lotId: string;
    quantity: number;
  }>;
  notes?: string;
}

export const ecartsService = {
  /**
   * Fetch list of ecarts with optional filters and pagination
   */
  getList: async (params?: EcartsFilters) => {
    const { data } = await apiClient.get<PaginatedResponse<IEcart>>("/ecarts", {
      params,
    });
    return data;
  },

  /**
   * Get a single ecart by ID
   */
  getById: async (id: string) => {
    const { data } = await apiClient.get<{ data: IEcart }>(`/ecarts/${id}`);
    return data.data;
  },

  /**
   * Submit justification for a pending ecart
   */
  addJustification: async (payload: JustificationPayload) => {
    const { data } = await apiClient.post<{ message: string }>(
      "/ecarts/justify",
      payload,
    );
    return data;
  },

  /**
   * Manual stock adjustment for a validated ecart
   */
  adjustStock: async (payload: StockAdjustmentPayload) => {
    const { data } = await apiClient.post<{ message: string }>(
      "/ecarts/adjust-stock",
      payload,
    );
    return data;
  },

  /**
   * Validate a justified ecart (CSA managers only)
   */
  validate: async (ecartId: string) => {
    const { data } = await apiClient.post<{ message: string }>(
      "/ecarts/validate",
      { ecartId },
    );
    return data;
  },

  /**
   * Reject an ecart with reason
   */
  reject: async (ecartId: string, rejectionReason: string) => {
    const { data } = await apiClient.post<{ message: string }>(
      "/ecarts/reject",
      { ecartId, rejectionReason },
    );
    return data;
  },

  /**
   * Resolve an ecart after stock adjustment
   */
  resolve: async (ecartId: string) => {
    const { data } = await apiClient.post<{ message: string }>(
      "/ecarts/resolve",
      { ecartId },
    );
    return data;
  },

  /**
   * Get stock movement logs for stock adjustment traceability
   */
  getStockMovements: async (ecartId: string) => {
    const { data } = await apiClient.get<{
      data: any[];
    }>(`/ecarts/${ecartId}/stock-movements`);
    return data.data;
  },

  /**
   * Get available stock lots for a specific product/entrepot
   */
  getAvailableLots: async (params?: {
    productId?: string;
    entrepotId?: string;
  }) => {
    const { data } = await apiClient.get<{
      data: any[];
    }>("/ecarts/available-lots", { params });
    return data.data;
  },

  /**
   * Get ecart statistics (dashboard summary)
   */
  getStats: async () => {
    const { data } = await apiClient.get<{
      pending: number;
      justified: number;
      validated: number;
      resolved: number;
      rejected: number;
    }>("/ecarts/stats");
    return data;
  },
};
