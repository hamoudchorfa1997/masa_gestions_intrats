import React, { useState } from "react";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import { useRole } from "@/lib/api/hooks/useRoles";
import {
  useRolePermissionsByRole,
  useCreateRolePermission,
  useDeleteRolePermission,
} from "@/lib/api/hooks/useRolePermissions";
import { useTranslation } from "next-i18next";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Restricted } from "@/components/restricted/Restricted";
import { PERMISSIONS, getAllPermissions } from "@/constants/permissions";
import { useToast } from "@/hooks/use-toast";

function RolePermissions() {
  const router = useRouter();
  const { id } = router.query;
  const { t: tCommon } = useTranslation("common");
  const { data: role, isLoading: roleLoading } = useRole(id as string);
  const { data: permissions, isLoading: permissionsLoading } =
    useRolePermissionsByRole(id as string);
  const createMutation = useCreateRolePermission();
  const deleteMutation = useDeleteRolePermission();
  const { toast } = useToast();

  const [selectedPermission, setSelectedPermission] = useState<string>("");
  const availablePermissions = getAllPermissions();

  const assignedPermissions = Array.isArray(permissions)
    ? permissions.map((p) => p.permission)
    : permissions?.data?.map((p) => p.permission) || [];

  const unassignedPermissions = availablePermissions.filter(
    (p) => !assignedPermissions.includes(p),
  );

  const handleAddPermission = async () => {
    if (!selectedPermission || !id) {
      toast({
        title: "Error",
        description: "Please select a permission",
        variant: "destructive",
      });
      return;
    }

    try {
      await createMutation.mutateAsync({
        roleId: id as string,
        permission: selectedPermission,
      });
      setSelectedPermission("");
    } catch (error) {
      console.error("Error adding permission:", error);
    }
  };

  const handleDeletePermission = async (permissionId: string) => {
    try {
      await deleteMutation.mutateAsync(permissionId);
    } catch (error) {
      console.error("Error deleting permission:", error);
    }
  };

  if (roleLoading || permissionsLoading) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>{tCommon("loading")}</p>
      </div>
    );
  }

  if (!role) {
    return (
      <div className="p-8 max-w-[1200px] mx-auto">
        <p>{tCommon("roleNotFound")}</p>
      </div>
    );
  }

  const permissionsArray = Array.isArray(permissions)
    ? permissions
    : permissions?.data || [];

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{tCommon("permissions")}</h1>
          <p className="text-gray-600 mt-1">
            {tCommon("managePermissionsFor")}: <strong>{role.name}</strong>
          </p>
        </div>
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
        >
          <ArrowLeft className="w-4 h-4" />
          {tCommon("back")}
        </button>
      </div>

      <Restricted permission={PERMISSIONS.ROLE.UPDATE}>
        <div className="mb-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">
            {tCommon("addPermission")}
          </h2>
          <div className="flex gap-2">
            <select
              value={selectedPermission}
              onChange={(e) => setSelectedPermission(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{tCommon("selectPermission")}</option>
              {unassignedPermissions.map((perm) => (
                <option key={perm} value={perm}>
                  {perm}
                </option>
              ))}
            </select>
            <button
              onClick={handleAddPermission}
              disabled={!selectedPermission || createMutation.isPending}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-600 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              {tCommon("ajouter")}
            </button>
          </div>
        </div>
      </Restricted>

      <div>
        <h2 className="text-lg font-semibold mb-4">
          {tCommon("assignedPermissions")}
        </h2>
        {permissionsArray.length === 0 ? (
          <div className="p-8 text-center bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-gray-600">{tCommon("noPermissionsAssigned")}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    {tCommon("permission")}
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    {tCommon("assignedAt")}
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    {tCommon("assignedBy")}
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">
                    {tCommon("Actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {permissionsArray.map((perm) => (
                  <tr
                    key={String(perm._id)}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                      {perm.permission}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {perm.assignedAt
                        ? new Date(perm.assignedAt).toLocaleDateString(
                            "fr-FR",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            },
                          )
                        : "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {typeof perm.assignedBy === "object" && perm.assignedBy
                        ? (perm.assignedBy as any).email
                        : "-"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Restricted permission={PERMISSIONS.ROLE.UPDATE}>
                        <button
                          onClick={() =>
                            handleDeletePermission(String(perm._id))
                          }
                          disabled={deleteMutation.isPending}
                          className="inline-flex items-center gap-2 px-3 py-1 text-red-600 hover:bg-red-50 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-4 h-4" />
                          {tCommon("remove")}
                        </button>
                      </Restricted>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("permissions"),
})(RolePermissions);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}
