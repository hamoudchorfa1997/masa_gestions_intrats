/**
 * Ecarts Module Utilities
 * Constants, formatters, and helper functions
 */

import { IEcart } from "@/lib/api/services/ecarts";

/**
 * Status constants
 */
export const ECART_STATUS = {
  PENDING: "PENDING",
  JUSTIFIED: "JUSTIFIED",
  VALIDATED: "VALIDATED",
  RESOLVED: "RESOLVED",
  REJECTED: "REJECTED",
} as const;

/**
 * Type constants
 */
export const ECART_TYPE = {
  BL_PV: "BL_PV",
  PHYSICAL_SYSTEM: "PHYSICAL_SYSTEM",
  SALES_BANKING: "SALES_BANKING",
} as const;

/**
 * Adjustment type constants
 */
export const ADJUSTMENT_TYPE = {
  DAMAGE: "DAMAGE",
  RETURN: "RETURN",
  LOSS: "LOSS",
  ADJUSTMENT: "ADJUSTMENT",
} as const;

/**
 * Status color mapping for badges
 */
export const getStatusColor = (
  status: "PENDING" | "JUSTIFIED" | "VALIDATED" | "RESOLVED" | "REJECTED",
): string => {
  const colorMap: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    JUSTIFIED: "bg-blue-100 text-blue-800",
    VALIDATED: "bg-purple-100 text-purple-800",
    RESOLVED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
  };
  return colorMap[status] || "bg-gray-100 text-gray-800";
};

/**
 * Get status label for display (typically for translations)
 */
export const getStatusLabel = (status: string): string => {
  const statusMap: Record<string, string> = {
    PENDING: "status.pending",
    JUSTIFIED: "status.justified",
    VALIDATED: "status.validated",
    RESOLVED: "status.resolved",
    REJECTED: "status.rejected",
  };
  return statusMap[status] || status;
};

/**
 * Type label mapping for display
 */
export const getTypeLabel = (type: string): string => {
  const typeMap: Record<string, string> = {
    BL_PV: "ecarts.type.bl_pv",
    PHYSICAL_SYSTEM: "ecarts.type.physical_vs_system",
    SALES_BANKING: "ecarts.type.sales_vs_banking",
  };
  return typeMap[type] || type;
};

/**
 * Type short label for compact display
 */
export const getTypeShortLabel = (type: string): string => {
  const typeMap: Record<string, string> = {
    BL_PV: "BL vs PV",
    PHYSICAL_SYSTEM: "Physical/System",
    SALES_BANKING: "Sales/Banking",
  };
  return typeMap[type] || type;
};

/**
 * Get adjustment type label for display
 */
export const getAdjustmentTypeLabel = (type: string): string => {
  const typeMap: Record<string, string> = {
    DAMAGE: "adjustment.damage",
    RETURN: "adjustment.return",
    LOSS: "adjustment.loss",
    ADJUSTMENT: "adjustment.adjustment",
  };
  return typeMap[type] || type;
};

/**
 * Check if ecart can be justified (is in PENDING status)
 */
export const canBeJustified = (ecart: IEcart): boolean => {
  return ecart.status === ECART_STATUS.PENDING;
};

/**
 * Check if ecart can be validated (is in JUSTIFIED status and user has permission)
 */
export const canBeValidated = (ecart: IEcart): boolean => {
  return ecart.status === ECART_STATUS.JUSTIFIED;
};

/**
 * Check if stock adjustment can be performed (is in VALIDATED status)
 */
export const canHaveStockAdjustment = (ecart: IEcart): boolean => {
  return ecart.status === ECART_STATUS.VALIDATED && !ecart.stockAdjustment;
};

/**
 * Check if ecart can be rejected (before validation)
 */
export const canBeRejected = (ecart: IEcart): boolean => {
  return (
    ecart.status === ECART_STATUS.PENDING ||
    ecart.status === ECART_STATUS.JUSTIFIED
  );
};

/**
 * Format discrepancy percentage
 */
export const formatDiscrepancyPercentage = (percentage?: number): string => {
  if (!percentage) return "0.00%";
  return `${percentage.toFixed(2)}%`;
};

/**
 * Format date for display
 */
export const formatDateDisplay = (date: string | Date): string => {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Format date only (without time)
 */
export const formatDateOnly = (date: string | Date): string => {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

/**
 * Get array of available actions based on ecart status
 */
export const getAvailableActions = (
  ecart: IEcart,
): Array<
  | "view_details"
  | "add_justification"
  | "validate"
  | "reject"
  | "stock_adjustment"
  | "resolve"
> => {
  const actions: Array<
    | "view_details"
    | "add_justification"
    | "validate"
    | "reject"
    | "stock_adjustment"
    | "resolve"
  > = ["view_details"];

  if (canBeJustified(ecart)) {
    actions.push("add_justification");
  }

  if (canBeValidated(ecart)) {
    actions.push("validate", "reject");
  }

  if (canHaveStockAdjustment(ecart)) {
    actions.push("stock_adjustment");
  }

  if (ecart.stockAdjustment && ecart.status === ECART_STATUS.VALIDATED) {
    actions.push("resolve");
  }

  return actions;
};

/**
 * Get severity level based on discrepancy percentage
 */
export const getSeverityLevel = (
  percentage?: number,
): "low" | "medium" | "high" => {
  if (!percentage) return "low";
  if (percentage < 5) return "low";
  if (percentage < 15) return "medium";
  return "high";
};

/**
 * Get severity color
 */
export const getSeverityColor = (
  severity: "low" | "medium" | "high",
): string => {
  const colorMap: Record<string, string> = {
    low: "bg-green-100 text-green-800",
    medium: "bg-yellow-100 text-yellow-800",
    high: "bg-red-100 text-red-800",
  };
  return colorMap[severity] || "bg-gray-100 text-gray-800";
};
