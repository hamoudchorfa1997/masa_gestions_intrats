import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { lettreCreditService } from "../services/lettreCredit";
import { PaginationParams } from "@/types/api";
import { ILetterOfCredit } from "@/models/LetterOfCredit";
import { consultationKeys } from "./useConsultations";

interface LettreCreditParams extends PaginationParams {
  consultationId?: string;
  isValidatedByCdd?: boolean;
  isReceived?: boolean;
}

// Query keys
export const lettreCreditKeys = {
  all: ["lettreCredit"] as const,
  lists: () => [...lettreCreditKeys.all, "list"] as const,
  list: (params?: LettreCreditParams) =>
    [...lettreCreditKeys.lists(), params] as const,
  details: () => [...lettreCreditKeys.all, "detail"] as const,
  detail: (id: string) => [...lettreCreditKeys.details(), id] as const,
};

// Get all lettres de crédit
export const useLettresCredit = (params?: LettreCreditParams) => {
  return useQuery({
    queryKey: lettreCreditKeys.list(params),
    queryFn: () => lettreCreditService.getAll(params),
    placeholderData: (previousData) => previousData,
  });
};

// Get single lettre de crédit
export const useLettreCredit = (id: string) => {
  return useQuery({
    queryKey: lettreCreditKeys.detail(id),
    queryFn: () => lettreCreditService.getById(id),
    enabled: !!id,
  });
};

// Create lettre de crédit
export const useCreateLettreCredit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (lettreCredit: ILetterOfCredit) =>
      lettreCreditService.create(lettreCredit),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: lettreCreditKeys.lists(),
      });
      // Also invalidate consultations since they may be related
      queryClient.invalidateQueries({
        queryKey: consultationKeys.lists(),
      });
    },
  });
};

// Update lettre de crédit
export const useUpdateLettreCredit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<ILetterOfCredit>;
    }) => lettreCreditService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: lettreCreditKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: lettreCreditKeys.detail(variables.id),
      });
    },
  });
};

// Delete lettre de crédit
export const useDeleteLettreCredit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => lettreCreditService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: lettreCreditKeys.lists(),
      });
    },
  });
};

// Change status
export const useChangeLettreCreditStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      newStatus,
      notes,
    }: {
      id: string;
      newStatus: string;
      notes?: string;
    }) => lettreCreditService.changeStatus(id, newStatus, notes),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: lettreCreditKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: lettreCreditKeys.detail(variables.id),
      });
    },
  });
};
