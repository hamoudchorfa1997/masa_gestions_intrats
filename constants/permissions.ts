export const PERMISSIONS = {
  USER: {
    READ: "user:read",
    CREATE: "user:create",
    UPDATE: "user:update",
    DELETE: "user:delete",
    RESET_PASSWORD: "user:reset_password",
  },
  ROLE: {
    READ: "role:read",
    CREATE: "role:create",
    UPDATE: "role:update",
    DELETE: "role:delete",
  },
  RECEPTION: {
    READ: "reception:read",
    CREATE: "reception:create",
    UPDATE: "reception:update",
  },
} as const;

export interface PermissionCategory {
  key: string;
  label: string;
  permissions: PermissionItem[];
}

export interface PermissionItem {
  key: string;
  value: string;
  label: string;
  description?: string;
}

export const PERMISSION_CATEGORIES: PermissionCategory[] = [
  {
    key: "USER",
    label: "Gestion des utilisateurs",
    permissions: [
      {
        key: "READ",
        value: "user:read",
        label: "Lecture",
        description: "Voir la liste des utilisateurs",
      },
      {
        key: "CREATE",
        value: "user:create",
        label: "Création",
        description: "Créer de nouveaux utilisateurs",
      },
      {
        key: "UPDATE",
        value: "user:update",
        label: "Modification",
        description: "Modifier les utilisateurs existants",
      },
      {
        key: "DELETE",
        value: "user:delete",
        label: "Suppression",
        description: "Supprimer les utilisateurs",
      },
      {
        key: "RESET_PASSWORD",
        value: "user:reset_password",
        label: "Réinitialiser le mot de passe",
        description: "Réinitialiser le mot de passe des utilisateurs",
      },
    ],
  },
  {
    key: "ROLE",
    label: "Gestion des rôles",
    permissions: [
      {
        key: "READ",
        value: "role:read",
        label: "Lecture",
        description: "Voir la liste des rôles",
      },
      {
        key: "CREATE",
        value: "role:create",
        label: "Création",
        description: "Créer de nouveaux rôles",
      },
      {
        key: "UPDATE",
        value: "role:update",
        label: "Modification",
        description: "Modifier les rôles existants",
      },
      {
        key: "DELETE",
        value: "role:delete",
        label: "Suppression",
        description: "Supprimer les rôles",
      },
    ],
  },
];

export const getAllPermissions = (): string[] => {
  const permissions: string[] = [];

  const extractPerms = (obj: any): void => {
    for (const key in obj) {
      if (typeof obj[key] === "string") {
        permissions.push(obj[key]);
      } else if (typeof obj[key] === "object") {
        extractPerms(obj[key]);
      }
    }
  };

  extractPerms(PERMISSIONS);
  return permissions;
};

export const getPermissionLabel = (permission: string): string => {
  for (const category of PERMISSION_CATEGORIES) {
    const perm = category.permissions.find((p) => p.value === permission);
    if (perm) {
      return `${category.label} - ${perm.label}`;
    }
  }
  return permission;
};

export const getPermissionDescription = (permission: string): string => {
  for (const category of PERMISSION_CATEGORIES) {
    const perm = category.permissions.find((p) => p.value === permission);
    if (perm) {
      return perm.description || "";
    }
  }
  return "";
};

export const isSuperAdmin = (roles: string[] = []): boolean => {
  return (
    roles.includes("root") ||
    roles.includes("super_admin") ||
    roles.includes("admin")
  );
};
