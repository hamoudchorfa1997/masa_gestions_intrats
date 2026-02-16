import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  conventionService,
  CreateConventionData,
  UpdateConventionData,
} from "../services/convention";
import { consultationKeys } from "./useConsultations";

// Query keys
export const conventionKeys = {
  all: ["conventions"] as const,
  lists: () => [...conventionKeys.all, "list"] as const,
  list: (consultationId?: string) =>
    [...conventionKeys.lists(), consultationId] as const,
  details: () => [...conventionKeys.all, "detail"] as const,
  detail: (id: string) => [...conventionKeys.details(), id] as const,
  byConsultation: (consultationId: string) =>
    [...conventionKeys.all, "byConsultation", consultationId] as const,
};

// Get all conventions
export const useConventions = (consultationId?: string) => {
  return useQuery({
    queryKey: conventionKeys.list(consultationId),
    queryFn: () => conventionService.getAll(consultationId),
    placeholderData: (previousData) => previousData,
  });
};

// Get single convention
export const useConvention = (id: string) => {
  return useQuery({
    queryKey: conventionKeys.detail(id),
    queryFn: () => conventionService.getById(id),
    enabled: !!id,
  });
};

// Get convention by consultation ID
export const useConventionByConsultation = (consultationId: string) => {
  return useQuery({
    queryKey: conventionKeys.byConsultation(consultationId),
    queryFn: () => conventionService.getByConsultationId(consultationId),
    enabled: !!consultationId,
  });
};

// Create convention
export const useCreateConvention = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (convention: CreateConventionData) =>
      conventionService.create(convention),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: conventionKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: conventionKeys.byConsultation(variables.consultationId),
      });
      // Invalidate consultation as well
      queryClient.invalidateQueries({
        queryKey: consultationKeys.detail(variables.consultationId),
      });
    },
  });
};

// Update convention
export const useUpdateConvention = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateConventionData }) =>
      conventionService.update(id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: conventionKeys.lists(),
      });
      if (response.data?._id) {
        queryClient.invalidateQueries({
          queryKey: conventionKeys.detail(response.data._id.toString()),
        });
      }
      // Invalidate consultation as status may have changed
      if (response.data?.consultationId) {
        const consultationId =
          typeof response.data.consultationId === "object"
            ? (response.data.consultationId as any)._id
            : response.data.consultationId;
        queryClient.invalidateQueries({
          queryKey: consultationKeys.detail(consultationId.toString()),
        });
        queryClient.invalidateQueries({
          queryKey: conventionKeys.byConsultation(consultationId.toString()),
        });
      }
    },
  });
};

// Delete convention
export const useDeleteConvention = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => conventionService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: conventionKeys.lists(),
      });
    },
  });
};
