import React, { useMemo, useState } from "react";
import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { Restricted } from "@/components/restricted/Restricted";
import { PERMISSIONS, PERMISSION_CATEGORIES } from "@/constants/permissions";
import { useRoles } from "@/lib/api/hooks/useRoles";
import { useRolePermissions } from "@/lib/api/hooks/useRolePermissions";
import { Users, Shield, Lock, Save, Loader } from "lucide-react";
import { rolePermissionService } from "@/lib/api/services/rolePermissions";
import { useToast } from "@/hooks/use-toast";

interface RoleWithPermissions {
  _id: string;
  name: string;
  titleFr?: string;
  titleAr?: string;
  permissions: {
    _id: string;
    permission: string;
    assignedAt?: Date;
  }[];
}

// Checkbox component
function PermCheckbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <div
      className="flex items-center justify-center cursor-pointer"
      onClick={() => onChange?.(!checked)}
    >
      {checked ? (
        <div
          style={{
            width: 22,
            height: 22,
            backgroundColor: "hsl(var(--primary)/ 0.8)",
            borderRadius: 4,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M2.5 7.5L5.5 10.5L11.5 4"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ) : (
        <div
          style={{
            width: 22,
            height: 22,
            border: "2px solid #d1d5db",
            borderRadius: 4,
            backgroundColor: "#fff",
          }}
        />
      )}
    </div>
  );
}

// Category card component
function CategoryCard({
  category,
  roles,
  modifiedPermissions,
  onPermissionChange,
}: {
  category: (typeof PERMISSION_CATEGORIES)[0];
  roles: RoleWithPermissions[];
  modifiedPermissions: { [roleId: string]: { [permValue: string]: boolean } };
  onPermissionChange: (
    roleId: string,
    permValue: string,
    checked: boolean,
  ) => void;
}) {
  const getCategoryIcon = (categoryKey: string) => {
    switch (categoryKey.toUpperCase()) {
      case "USER":
        return Users;
      case "ROLE":
        return Shield;
      default:
        return Lock;
    }
  };

  const Icon = getCategoryIcon(category.key);
  const { t: tCommon } = useTranslation("common");
  const hasPermission = (role: RoleWithPermissions, permValue: string) => {
    // Check if there's a modification for this permission
    if (
      modifiedPermissions[role._id] &&
      modifiedPermissions[role._id][permValue] !== undefined
    ) {
      return modifiedPermissions[role._id][permValue];
    }
    // Otherwise check original permissions
    return role.permissions.some((p) => p.permission === permValue);
  };

  return (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        backgroundColor: "#fff",
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
        overflow: "hidden",
      }}
    >
      {/* Card header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "14px 20px",
          borderBottom: "1px solid #e5e7eb",
          backgroundColor: "#f8fafc",
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            border: "1.5px solid #cbd5e1",
            backgroundColor: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon size={18} className="text-slate-600" />
        </div>
        <span style={{ fontSize: 17, fontWeight: 600, color: "#1e293b" }}>
          {category.label}
        </span>
      </div>

      {/* Column headers */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `1fr ${roles.map(() => "140px").join(" ")}`,
          borderBottom: "1px solid #eef2f7",
          backgroundColor: "#f8fafc",
          padding: "10px 20px",
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: "#94a3b8",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {tCommon("Actions")}
        </span>
        {roles.map((role) => (
          <div key={role._id} className="text-center">
            <div style={{ fontSize: 13, fontWeight: 600, color: "#1e293b" }}>
              {role.titleFr || role.name}
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>{role.name}</div>
          </div>
        ))}
      </div>

      {/* Permission rows */}
      {category.permissions.map((perm, idx) => (
        <div
          key={perm.value}
          style={{
            display: "grid",
            gridTemplateColumns: `1fr ${roles.map(() => "140px").join(" ")}`,
            padding: "14px 20px",
            borderBottom:
              idx < category.permissions.length - 1
                ? "1px solid #f1f5f9"
                : "none",
            alignItems: "center",
          }}
        >
          {/* Permission label */}
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>
              {perm.label}
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 1 }}>
              {perm.description}
            </div>
          </div>

          {/* Checkboxes per role */}
          {roles.map((role) => (
            <PermCheckbox
              key={role._id}
              checked={hasPermission(role, perm.value)}
              onChange={(checked) =>
                onPermissionChange(role._id, perm.value, checked)
              }
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// Main page component
function PermissionsPage() {
  const { t: tCommon } = useTranslation("common");
  const { toast } = useToast();
  const { data: roles, isLoading: rolesLoading } = useRoles();
  const { data: allPermissions, isLoading: permissionsLoading } =
    useRolePermissions();

  const [modifiedPermissions, setModifiedPermissions] = useState<{
    [roleId: string]: { [permValue: string]: boolean };
  }>({});
  const [isSaving, setIsSaving] = useState(false);

  const rolesWithPermissions = useMemo<RoleWithPermissions[]>(() => {
    const rolesArray = Array.isArray(roles) ? roles : roles?.data || [];
    const permissionsArray = Array.isArray(allPermissions)
      ? allPermissions
      : allPermissions?.data || [];

    return rolesArray.map((role: any) => ({
      _id: role._id,
      name: role.name,
      titleFr: role.titleFr,
      titleAr: role.titleAr,
      permissions: permissionsArray
        .filter(
          (perm: any) =>
            String(perm.roleId?._id || perm.roleId) === String(role._id),
        )
        .map((perm: any) => ({
          _id: perm._id,
          permission: perm.permission,
          assignedAt: perm.assignedAt,
        })),
    }));
  }, [roles, allPermissions]);

  const handlePermissionChange = (
    roleId: string,
    permValue: string,
    checked: boolean,
  ) => {
    setModifiedPermissions((prev) => ({
      ...prev,
      [roleId]: {
        ...prev[roleId],
        [permValue]: checked,
      },
    }));
  };

  const handleSavePermissions = async () => {
    setIsSaving(true);
    try {
      for (const roleId in modifiedPermissions) {
        for (const permValue in modifiedPermissions[roleId]) {
          const newState = modifiedPermissions[roleId][permValue];
          const originalRole = rolesWithPermissions.find(
            (r) => r._id === roleId,
          );
          const hasOriginal = originalRole?.permissions.some(
            (p) => p.permission === permValue,
          );

          if (newState && !hasOriginal) {
            // Add permission
            await rolePermissionService.create({
              roleId,
              permission: permValue,
            });
          } else if (!newState && hasOriginal) {
            // Remove permission
            await rolePermissionService.deleteByRoleAndPermission(
              roleId,
              permValue,
            );
          }
        }
      }

      setModifiedPermissions({});
      toast({
        title: "Succès",
        description: "Les permissions ont été enregistrées avec succès",
        variant: "default",
      });

      // Refresh permissions
      window.location.reload();
    } catch (error) {
      console.error("Error saving permissions:", error);
      toast({
        title: "Erreur",
        description: "Erreur lors de l'enregistrement des permissions",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (rolesLoading || permissionsLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        {tCommon("loading")}
      </div>
    );
  }

  if (rolesWithPermissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400">
        <p>{tCommon("noRolesFound")}</p>
      </div>
    );
  }

  const hasChanges = Object.keys(modifiedPermissions).length > 0;

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
      {/* Page header with save button */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 28,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#1e293b",
              margin: 0,
            }}
          >
            {tCommon("permissions")}
          </h1>
          <p
            style={{ fontSize: 13, color: "#64748b", marginTop: 4, margin: 0 }}
          >
            Affichage des permissions de tous les rôles du système
          </p>
        </div>

        <Restricted permission={PERMISSIONS.ROLE.UPDATE}>
          <button
            onClick={handleSavePermissions}
            disabled={!hasChanges || isSaving}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 20px",
              backgroundColor:
                hasChanges && !isSaving
                  ? "hsl(var(--primary) / 0.8)"
                  : "#a8b5c2",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 600,
              cursor: hasChanges && !isSaving ? "pointer" : "not-allowed",
              opacity: hasChanges && !isSaving ? 1 : 0.6,
              transition: "all 0.2s",
            }}
          >
            {isSaving ? (
              <>
                <Loader size={16} className="animate-spin" />
                {tCommon("saving")}...
              </>
            ) : (
              <>
                <Save size={16} />
                {tCommon("save")}
              </>
            )}
          </button>
        </Restricted>
      </div>

      {/* Permission category cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {PERMISSION_CATEGORIES.length > 0 ? (
          PERMISSION_CATEGORIES.map((category) => (
            <CategoryCard
              key={category.key}
              category={category}
              roles={rolesWithPermissions}
              modifiedPermissions={modifiedPermissions}
              onPermissionChange={handlePermissionChange}
            />
          ))
        ) : (
          <div className="p-8 text-center bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-gray-600">{tCommon("noPermissionsFound")}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("permissions"),
})(PermissionsPage);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}
