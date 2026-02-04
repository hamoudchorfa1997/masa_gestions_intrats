import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  consultationService,
  CreateConsultationData,
} from "../services/consultation";
import { PaginationParams } from "@/types/api";
import { IConsultation } from "@/models/Consultation";
import { besoinKeys } from "./useBesoins";

interface ConsultationParams extends PaginationParams {
  status?: string;
  besoinsId?: string;
}

// Query keys
export const consultationKeys = {
  all: ["consultations"] as const,
  lists: () => [...consultationKeys.all, "list"] as const,
  list: (params?: ConsultationParams) =>
    [...consultationKeys.lists(), params] as const,
  details: () => [...consultationKeys.all, "detail"] as const,
  detail: (id: string) => [...consultationKeys.details(), id] as const,
};

// Get all consultations
export const useConsultations = (params?: ConsultationParams) => {
  return useQuery({
    queryKey: consultationKeys.list(params),
    queryFn: () => consultationService.getAll(params),
    placeholderData: (previousData) => previousData,
  });
};

// Get single consultation
export const useConsultation = (id: string) => {
  return useQuery({
    queryKey: consultationKeys.detail(id),
    queryFn: () => consultationService.getById(id),
    enabled: !!id,
  });
};

// Create consultation
export const useCreateConsultation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (consultation: CreateConsultationData) =>
      consultationService.create(consultation),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: consultationKeys.lists(),
      });
      // Also invalidate besoins since status changes
      queryClient.invalidateQueries({
        queryKey: besoinKeys.lists(),
      });
    },
  });
};

// Update consultation
export const useUpdateConsultation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<IConsultation> }) =>
      consultationService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: consultationKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: consultationKeys.detail(variables.id),
      });
    },
  });
};

// Delete consultation
export const useDeleteConsultation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => consultationService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: consultationKeys.lists(),
      });
    },
  });
};

// Attribuer consultation to fournisseur
export const useAttribuerConsultation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      attributions,
    }: {
      id: string;
      attributions: { productId: string; fournisseurId: string }[];
    }) => consultationService.attribuer(id, attributions),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: consultationKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: consultationKeys.detail(variables.id),
      });
    },
  });
};
