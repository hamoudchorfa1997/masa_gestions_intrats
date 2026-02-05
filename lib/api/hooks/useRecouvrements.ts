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
  statistics: (campaignId?: string) =>
    [...recouvrementKeys.all, "statistics", campaignId] as const,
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
    mutationFn: (campaignId?: string) =>
      recouvrementService.autoReconcile(campaignId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: recouvrementKeys.reconciliations(),
      });

      const messages = [];
      if (data.matched > 0)
        messages.push(`${data.matched} rapprochements exacts`);
      if (data.partiallyPaid > 0)
        messages.push(`${data.partiallyPaid} paiements partiels`);
      if (data.underpaid > 0) messages.push(`${data.underpaid} sous-payés`);
      if (data.overpaid > 0) messages.push(`${data.overpaid} sur-payés`);
      if (data.unpaid > 0) messages.push(`${data.unpaid} impayés`);
      if (data.unmatchedTransactions > 0)
        messages.push(
          `${data.unmatchedTransactions} transactions non rapprochées`,
        );

      toast.success(`Rapprochement effectué: ${messages.join(", ")}`);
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

// Postpone reconciliations
export const usePostponeReconciliations = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ids, comment }: { ids: string[]; comment?: string }) =>
      recouvrementService.postponeReconciliations(ids, comment),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: recouvrementKeys.reconciliations(),
      });
      toast.success(`${data.postponed} réconciliations reportées`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Erreur lors du report");
    },
  });
};

// Get statistics
export const useRecouvrementStatistics = (campaignId?: string) => {
  return useQuery({
    queryKey: recouvrementKeys.statistics(campaignId),
    queryFn: () => recouvrementService.getStatistics(campaignId),
  });
};

// Get reconciliation report
// export const useReconciliationReport = () => {
//   return useQuery({
//     queryKey: recouvrementKeys.report(),
//     queryFn: () => recouvrementService.getReconciliationReport(),
//   });
// };
