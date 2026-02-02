import apiClient from "../client";
import { PaginatedResponse, PaginationParams } from "@/types/api";
import type { IRolePermission } from "@/models/RolePermission";

export const rolePermissionService = {
  getAll: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<
      PaginatedResponse<IRolePermission> | IRolePermission[]
    >("/role-permissions", {
      params,
    });
    return data;
  },

  getByRoleId: async (roleId: string, params?: PaginationParams) => {
    const { data } = await apiClient.get<
      PaginatedResponse<IRolePermission> | IRolePermission[]
    >("/role-permissions", {
      params: {
        roleId,
        ...params,
      },
    });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await apiClient.get<IRolePermission>(
      `/role-permissions/${id}`,
    );
    return data;
  },

  create: async (rolePermission: { roleId: string; permission: string }) => {
    const { data } = await apiClient.post<IRolePermission>(
      "/role-permissions",
      rolePermission,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{ message: string }>(
      `/role-permissions/${id}`,
    );
    return data;
  },

  deleteByRoleAndPermission: async (roleId: string, permission: string) => {
    // First get all permissions for the role to find the matching one
    const allPermissions = await rolePermissionService.getByRoleId(roleId);
    const permissionArray = Array.isArray(allPermissions)
      ? allPermissions
      : allPermissions.data || [];

    const rolePermission = permissionArray.find(
      (p) => p.permission === permission,
    );

    if (rolePermission) {
      return rolePermissionService.delete(String(rolePermission._id));
    }

    throw new Error("Permission not found for this role");
  },
};
