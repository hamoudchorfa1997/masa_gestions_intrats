import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rolePermissionService } from "../services/rolePermissions";
import { useToast } from "@/hooks/use-toast";
import type { IRolePermission } from "@/models/RolePermission";
import { PaginationParams } from "@/types/api";

export const useRolePermissions = (params?: PaginationParams) => {
  return useQuery({
    queryKey: ["rolePermissions", params],
    queryFn: () => rolePermissionService.getAll(params),
  });
};

export const useRolePermissionsByRole = (
  roleId: string,
  params?: PaginationParams,
) => {
  return useQuery({
    queryKey: ["rolePermissions", roleId, params],
    queryFn: () => rolePermissionService.getByRoleId(roleId, params),
    enabled: !!roleId,
  });
};

export const useRolePermissionById = (id: string) => {
  return useQuery({
    queryKey: ["rolePermission", id],
    queryFn: () => rolePermissionService.getById(id),
    enabled: !!id,
  });
};

export const useCreateRolePermission = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (rolePermission: { roleId: string; permission: string }) =>
      rolePermissionService.create(rolePermission),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["rolePermissions"],
      });
      queryClient.invalidateQueries({
        queryKey: ["rolePermissions", data.roleId],
      });
      toast({
        title: "Success",
        description: "Permission assigned successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description:
          error.response?.data?.message || "Failed to assign permission",
        variant: "destructive",
      });
    },
  });
};

export const useDeleteRolePermission = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (id: string) => rolePermissionService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["rolePermissions"],
      });
      toast({
        title: "Success",
        description: "Permission removed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description:
          error.response?.data?.message || "Failed to remove permission",
        variant: "destructive",
      });
    },
  });
};

export const useDeleteRolePermissionByRoleAndPermission = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({
      roleId,
      permission,
    }: {
      roleId: string;
      permission: string;
    }) => rolePermissionService.deleteByRoleAndPermission(roleId, permission),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["rolePermissions"],
      });
      toast({
        title: "Success",
        description: "Permission removed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description:
          error.response?.data?.message || "Failed to remove permission",
        variant: "destructive",
      });
    },
  });
};
