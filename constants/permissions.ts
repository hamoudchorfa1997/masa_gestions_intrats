export const PERMISSIONS = {
  USER: {
    READ: "user:read",
    CREATE: "user:create",
    UPDATE: "user:update",
    DELETE: "user:delete",
    RESET_PASSWORD: "user:reset_password",
  },
  // ROLE: {
  //   READ: "role:read",
  //   CREATE: "role:create",
  //   UPDATE: "role:update",
  //   DELETE: "role:delete",
  // },

  // UTILISATEURS: {
  //   READ: "utilisateur:read",
  //   CREATE: "utilisateur:create",
  //   UPDATE: "utilisateur:update",
  //   DELETE: "utilisateur:delete",
  //   RESET_PASSWORD: "utilisateur:reset_password",
  // },
} as const;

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

export const isSuperAdmin = (roles: string[] = []): boolean => {
  return (
    roles.includes("root") ||
    roles.includes("super_admin") ||
    roles.includes("admin")
  );
};
