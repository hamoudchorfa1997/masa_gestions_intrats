import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import { IReconciliation } from "@/models/Reconciliation";
import { IBankTransaction } from "@/models/BankTransaction";

export interface ImportResult {
  imported: number;
  duplicates: number;
  errors: number;
  transactions?: IBankTransaction[];
}

export interface ReconciliationResult {
  total: number;
  matched: number;
  underpaid: number;
  overpaid: number;
  partiallyPaid: number;
  unpaid: number;
  unmatchedTransactions: number;
  reconciliations?: IReconciliation[];
}

export interface ReconciliationReport {
  total: number;
  matched: number;
  underpaid: number;
  overpaid: number;
  partiallyPaid: number;
  unpaid: number;
  unmatchedTransactions: number;
  totalExpected: number;
  totalReceived: number;
  totalDifference: number;
  reconciliations: IReconciliation[];
}

export interface RecouvrementStatistics {
  amountSold: number;
  amountBankDeposit: number;
  amountCDD: number;
  amountMA: number;
  cddCurrency: string; // Always "MRU" - all amounts are converted
}

export const recouvrementService = {
  // Bank transactions
  importBankTransactions: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const { data } = await apiClient.post<ImportResult>(
      "/recouvrement/bank-transactions/import",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return data;
  },

  getBankTransactions: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<IBankTransaction>>(
      "/recouvrement/bank-transactions",
      { params },
    );
    return data;
  },

  // Reconciliation
  autoReconcile: async (campaignId?: string) => {
    const { data } = await apiClient.post<ReconciliationResult>(
      "/recouvrement/reconciliation/auto",
      { campaignId },
    );
    return data;
  },

  getReconciliations: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<any>("/recouvrement/reconciliation", {
      params,
    });
    // Transform the response to match PaginatedResponse structure
    return {
      data: data.reconciliations || [],
      pagination: data.pagination,
    };
  },

  getReconciliationById: async (id: string) => {
    const { data } = await apiClient.get<IReconciliation>(
      `/recouvrement/reconciliation/${id}`,
    );
    return data;
  },

  updateReconciliation: async (
    id: string,
    reconciliation: Partial<IReconciliation>,
  ) => {
    const { data } = await apiClient.put<IReconciliation>(
      `/recouvrement/reconciliation/${id}`,
      reconciliation,
    );
    return data;
  },

  validateReconciliations: async (ids: string[]) => {
    const { data } = await apiClient.post<{
      message: string;
      validated: number;
    }>("/recouvrement/reconciliation/validate", { ids });
    return data;
  },

  postponeReconciliations: async (ids: string[], comment?: string) => {
    const { data } = await apiClient.post<{
      success: boolean;
      message: string;
      postponed: number;
    }>("/recouvrement/reconciliation/postpone", { ids, comment });
    return data;
  },

  // Get statistics
  getStatistics: async (campaignId?: string) => {
    const { data } = await apiClient.get<RecouvrementStatistics>(
      "/recouvrement/statistics",
      { params: campaignId ? { campaignId } : {} },
    );
    return data;
  },

  //   getReconciliationReport: async () => {
  //     const { data } = await apiClient.get<ReconciliationReport>(
  //       "/recouvrement/reconciliation/report",
  //     );
  //     return data;
  //   },
};
