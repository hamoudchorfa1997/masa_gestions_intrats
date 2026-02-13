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
  BESOIN: {
    READ: "besoin:read",
    CREATE: "besoin:create",
    UPDATE: "besoin:update",
    DELETE: "besoin:delete",
  },
  CONSULTATION: {
    READ: "consultation:read",
    CREATE: "consultation:create",
    UPDATE: "consultation:update",
    DELETE: "consultation:delete",
  },
  RECEPTION: {
    READ: "reception:read",
    CREATE: "reception:create",
    UPDATE: "reception:update",
    DELETE: "reception:delete",
  },
  LETTRE_CREDIT: {
    READ: "lettre_credit:read",
    CREATE: "lettre_credit:create",
    UPDATE: "lettre_credit:update",
    DELETE: "lettre_credit:delete",
    // Status transition permissions
    SEND_TO_CDD: "lettre_credit:send_to_cdd",
    SEND_TO_MFP: "lettre_credit:send_to_mfp",
    APPROVE_MF: "lettre_credit:approve_mf",
    REJECT_MF: "lettre_credit:reject_mf",
    SEND_LC_TO_BCM: "lettre_credit:send_lc_to_bcm",
    CONFIRM_LC: "lettre_credit:confirm_lc",
    MARK_AS_CHARGED: "lettre_credit:mark_as_charged",
    MARK_READY_FOR_RECEPTION: "lettre_credit:mark_ready_for_reception",
    ATTACH_DOCUMENT: "lettre_credit:attach_document",
  },
  STOCKAGE_LOGISTIQUE: {
    READ: "stockage_logistique:read",
    MOVE_STOCK: "stockage_logistique:move_stock",
  },
  BENEFICIAIRE: {
    READ: "beneficiaire:read",
    CREATE: "beneficiaire:create",
    UPDATE: "beneficiaire:update",
    DELETE: "beneficiaire:delete",
  },
  HISTORIQUE: {
    READ: "historique:read",
  },
  RECOUVREMENT_STATISTIQUE: {
    READ: "recouvrement_statistique:read",
  },
  RECOUVREMENT_RAPPROCHEMENT: {
    READ: "recouvrement_rapprochement:read",
    CREATE: "recouvrement_rapprochement:create",
    UPDATE: "recouvrement_rapprochement:update",
    DELETE: "recouvrement_rapprochement:delete",
  },
  INVENTAIRE: {
    READ: "inventaire:read",
    CREATE: "inventaire:create",
    UPDATE: "inventaire:update",
    DELETE: "inventaire:delete",
  },
  ECARTS: {
    READ: "ecarts:read",
    CREATE: "ecarts:create",
    UPDATE: "ecarts:update",
    JUSTIFY: "ecarts:justify",
    REJECT: "ecarts:reject",
    VALIDATE: "ecarts:validate",
    ADJUST_STOCK: "ecarts:adjust_stock",
  },
  COMPAGNE: {
    READ: "compagne:read",
    CREATE: "compagne:create",
    UPDATE: "compagne:update",
    DELETE: "compagne:delete",
  },
  PRODUIT: {
    READ: "produit:read",
    CREATE: "produit:create",
    UPDATE: "produit:update",
    DELETE: "produit:delete",
  },
  ENTREPOT: {
    READ: "entrepot:read",
    CREATE: "entrepot:create",
    UPDATE: "entrepot:update",
    DELETE: "entrepot:delete",
  },
  FOURNISSEUR: {
    READ: "fournisseur:read",
    CREATE: "fournisseur:create",
    UPDATE: "fournisseur:update",
    DELETE: "fournisseur:delete",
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

// Mapping des libellés et descriptions pour chaque permission
interface PermissionMetadata {
  label: string;
  description?: string;
}

type PermissionMetadataMap = {
  [category: string]: {
    categoryLabel: string;
    permissions: {
      [action: string]: PermissionMetadata;
    };
  };
};

// Traductions standards pour les actions communes
const ACTION_LABELS: Record<
  string,
  { label: string; descriptionTemplate: string }
> = {
  READ: {
    label: "Lecture",
    descriptionTemplate: "Voir la liste des {category}",
  },
  CREATE: {
    label: "Création",
    descriptionTemplate: "Créer de nouveaux {category}",
  },
  UPDATE: {
    label: "Modification",
    descriptionTemplate: "Modifier les {category} existants",
  },
  DELETE: {
    label: "Suppression",
    descriptionTemplate: "Supprimer les {category}",
  },
  RESET_PASSWORD: {
    label: "Réinitialiser le mot de passe",
    descriptionTemplate: "Réinitialiser le mot de passe des {category}",
  },
};

// Traductions des noms de catégories
const CATEGORY_LABELS: Record<string, string> = {
  USER: "utilisateurs",
  ROLE: "rôles",
  BESOIN: "besoins",
  CONSULTATION: "consultations",
};

// Génération automatique des métadonnées à partir de PERMISSIONS
const generatePermissionMetadata = (): PermissionMetadataMap => {
  const metadata: PermissionMetadataMap = {};

  Object.entries(PERMISSIONS).forEach(([categoryKey, permissions]) => {
    const categoryLabel =
      CATEGORY_LABELS[categoryKey] || categoryKey.toLowerCase();
    const categoryLabelFormatted =
      categoryLabel.charAt(0).toUpperCase() + categoryLabel.slice(1);

    metadata[categoryKey] = {
      categoryLabel: `Gestion des ${categoryLabel}`,
      permissions: {},
    };

    Object.keys(permissions).forEach((actionKey) => {
      const actionConfig = ACTION_LABELS[actionKey];
      if (actionConfig) {
        metadata[categoryKey].permissions[actionKey] = {
          label: actionConfig.label,
          description: actionConfig.descriptionTemplate.replace(
            "{category}",
            categoryLabel,
          ),
        };
      } else {
        // Fallback pour les actions non standard
        metadata[categoryKey].permissions[actionKey] = {
          label: actionKey.replace(/_/g, " "),
        };
      }
    });
  });

  return metadata;
};

const PERMISSION_METADATA: PermissionMetadataMap = generatePermissionMetadata();

// Génération automatique de PERMISSION_CATEGORIES à partir de PERMISSIONS
const generatePermissionCategories = (): PermissionCategory[] => {
  return Object.entries(PERMISSIONS).map(([categoryKey, permissions]) => {
    const metadata = PERMISSION_METADATA[categoryKey];

    const permissionItems: PermissionItem[] = Object.entries(permissions).map(
      ([actionKey, permissionValue]) => {
        const actionMetadata = metadata?.permissions[actionKey];
        return {
          key: actionKey,
          value: permissionValue,
          label: actionMetadata?.label || actionKey,
          description: actionMetadata?.description,
        };
      },
    );

    return {
      key: categoryKey,
      label: metadata?.categoryLabel || categoryKey,
      permissions: permissionItems,
    };
  });
};

export const PERMISSION_CATEGORIES: PermissionCategory[] =
  generatePermissionCategories();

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
