import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { recouvrementService } from "../services/recouvrements";
import { PaginationParams } from "@/types/api";
import { IReconciliation } from "@/models/Reconciliation";
import toast from "react-hot-toast";

// Query keys
export const recouvrementKeys = {
  all: ["recouvrements"] as const,
  bankTransactions: () =>
    [...recouvrementKeys.all, "bank-transactions"] as const,
  bankTransactionsList: (params?: PaginationParams) =>
    [...recouvrementKeys.bankTransactions(), params] as const,
  reconciliations: () => [...recouvrementKeys.all, "reconciliations"] as const,
  reconciliationsList: (params?: PaginationParams) =>
    [...recouvrementKeys.reconciliations(), params] as const,
  reconciliationDetail: (id: string) =>
    [...recouvrementKeys.reconciliations(), id] as const,
  report: () => [...recouvrementKeys.all, "report"] as const,
};

// Get bank transactions
export const useBankTransactions = (params?: PaginationParams) => {
  return useQuery({
    queryKey: recouvrementKeys.bankTransactionsList(params),
    queryFn: () => recouvrementService.getBankTransactions(params),
    placeholderData: (previousData) => previousData,
  });
};

// Import bank transactions
export const useImportBankTransactions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) =>
      recouvrementService.importBankTransactions(file),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: recouvrementKeys.bankTransactions(),
      });
      toast.success(`${data.imported} transactions importées avec succès`);
      if (data.duplicates > 0) {
        toast(`${data.duplicates} doublons ignorés`, { icon: "ℹ️" });
      }
      if (data.errors > 0) {
        toast.error(`${data.errors} erreurs détectées`);
      }
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Erreur lors de l'importation",
      );
    },
  });
};

// Get reconciliations
export const useReconciliations = (params?: PaginationParams) => {
  return useQuery({
    queryKey: recouvrementKeys.reconciliationsList(params),
    queryFn: () => recouvrementService.getReconciliations(params),
    placeholderData: (previousData) => previousData,
  });
};

// Get single reconciliation
export const useReconciliation = (id: string) => {
  return useQuery({
    queryKey: recouvrementKeys.reconciliationDetail(id),
    queryFn: () => recouvrementService.getReconciliationById(id),
    enabled: !!id,
  });
};

// Auto reconcile
export const useAutoReconcile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => recouvrementService.autoReconcile(),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: recouvrementKeys.reconciliations(),
      });
      toast.success(`${data.matched} réconciliations créées`);
      if (data.unmatched > 0) {
        toast(`${data.unmatched} ventes non rapprochées`, { icon: "ℹ️" });
      }
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
          "Erreur lors du rapprochement automatique",
      );
    },
  });
};

// Update reconciliation
export const useUpdateReconciliation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<IReconciliation>;
    }) => recouvrementService.updateReconciliation(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: recouvrementKeys.reconciliations(),
      });
      queryClient.invalidateQueries({
        queryKey: recouvrementKeys.reconciliationDetail(variables.id),
      });
      toast.success("Réconciliation mise à jour");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Erreur lors de la mise à jour",
      );
    },
  });
};

// Validate reconciliations
export const useValidateReconciliations = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids: string[]) =>
      recouvrementService.validateReconciliations(ids),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: recouvrementKeys.reconciliations(),
      });
      queryClient.invalidateQueries({
        queryKey: recouvrementKeys.report(),
      });
      toast.success(`${data.validated} réconciliations validées`);
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Erreur lors de la validation",
      );
    },
  });
};

// Get reconciliation report
export const useReconciliationReport = () => {
  return useQuery({
    queryKey: recouvrementKeys.report(),
    queryFn: () => recouvrementService.getReconciliationReport(),
  });
};
