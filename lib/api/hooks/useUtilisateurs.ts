import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { utilisateurService } from "../services/utilisateurs";
import { PaginationParams } from "@/types/api";
import { IUser } from "@/models";

// Query keys
export const utilisateurKeys = {
  all: ["utilisateurs"] as const,
  lists: () => [...utilisateurKeys.all, "list"] as const,
  list: (params?: PaginationParams) =>
    [...utilisateurKeys.lists(), params] as const,
  details: () => [...utilisateurKeys.all, "detail"] as const,
  detail: (id: string) => [...utilisateurKeys.details(), id] as const,
};

// Get all utilisateurs
export const useUtilisateurs = (params?: PaginationParams) => {
  return useQuery({
    queryKey: utilisateurKeys.list(params),
    queryFn: () => utilisateurService.getAll(params),
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new data
  });
};

// Get single utilisateur
export const useUtilisateur = (id: string) => {
  return useQuery({
    queryKey: utilisateurKeys.detail(id),
    queryFn: () => utilisateurService.getById(id),
    enabled: !!id,
  });
};

// Create utilisateur
export const useCreateUtilisateur = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (utilisateur: Partial<IUser>) =>
      utilisateurService.create(utilisateur),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: utilisateurKeys.lists(),
      });
    },
  });
};

// Update utilisateur
export const useUpdateUtilisateur = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<IUser> }) =>
      utilisateurService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: utilisateurKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: utilisateurKeys.detail(variables.id),
      });
    },
  });
};

// Delete utilisateur
export const useDeleteUtilisateur = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => utilisateurService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: utilisateurKeys.lists(),
      });
    },
  });
};

// Request password reset
export const useRequestPasswordReset = () => {
  return useMutation({
    mutationFn: (userId: string) =>
      utilisateurService.requestPasswordReset(userId),
  });
};

// Verify reset token
export const useVerifyResetToken = (token: string) => {
  return useQuery({
    queryKey: ["resetToken", token],
    queryFn: () => utilisateurService.verifyResetToken(token),
    enabled: !!token,
  });
};

// Reset password
export const useResetPassword = () => {
  return useMutation({
    mutationFn: ({
      token,
      password,
      passwordConfirmation,
    }: {
      token: string;
      password: string;
      passwordConfirmation: string;
    }) =>
      utilisateurService.resetPassword(token, password, passwordConfirmation),
  });
};
