export const BESOIN_STATUS = {
  DRAFT: "DRAFT",

  CAAM_SENT: "CAAM_SENT",
} as const;
export type BesoinStatus = keyof typeof BESOIN_STATUS;
export const CONSULTATION_STATUS = {
  OPEN: "OPEN",
  INVITED_SUPPLIERS: "INVITED_SUPPLIERS",
  ASSIGNED_SUPPLIER: "ASSIGNED_SUPPLIER",
  CREDIT_REQUESTED: "CREDIT_REQUESTED",
  TRANSMITTED_TO_CDD: "TRANSMITTED_TO_CDD",
  CDD_CONFIRMED: "CDD_CONFIRMED",
  IN_TRANSIT: "IN_TRANSIT",
  ARRIVED_AT_PORT: "ARRIVED_AT_PORT",
  RECEIVED: "RECEIVED",
  CLOSED: "CLOSED",
} as const;
export type ConsultationStatus = keyof typeof CONSULTATION_STATUS;

export const SALE_STATUS = {
  UNPAID: "UNPAID",
  PARTIAL: "PARTIAL",
  PAID: "PAID",
} as const;
export type SaleStatus = (typeof SALE_STATUS)[keyof typeof SALE_STATUS];

export const statusColorMap: Record<ConsultationStatus, any> = {
  OPEN: "bg-blue-100 text-blue-800",
  INVITED_SUPPLIERS: "bg-yellow-100 text-yellow-800",
  ASSIGNED_SUPPLIER: "bg-purple-100 text-purple-800",
  CREDIT_REQUESTED: "bg-orange-100 text-orange-800",
  TRANSMITTED_TO_CDD: "bg-sky-100 text-sky-800",
  CDD_CONFIRMED: "bg-green-100 text-green-800",
  IN_TRANSIT: "bg-indigo-100 text-indigo-800",
  ARRIVED_AT_PORT: "bg-cyan-100 text-cyan-800",
  RECEIVED: "bg-emerald-100 text-emerald-800",
  CLOSED: "bg-gray-200 text-gray-700",
};

export const RAPPROCHEMENT_STATUS = {
  MATCHED: "MATCHED",
  UNDERPAID: "UNDERPAID",
  OVERPAID: "OVERPAID",
  PARTIALLY_PAID: "PARTIALLY_PAID",
  UNPAID: "UNPAID",
  UNMATCHED_BANK_TRANSACTION: "UNMATCHED_BANK_TRANSACTION",
} as const;
export type RapprochementStatus =
  (typeof RAPPROCHEMENT_STATUS)[keyof typeof RAPPROCHEMENT_STATUS];

export const INVENTAIRE_STATUS = {
  OK: "OK",
  EXCESS: "EXCESS",
  SHORTAGE: "SHORTAGE",
} as const;
export const LETTER_OF_CREDIT_STATUS = {
  SENT_TO_CDD: "SENT_TO_CDD", //
  SENT_TO_MFP: "SENT_TO_MFP", //
  APPROVED_MF: "APPROVED_MF",
  LC_SENT_TO_BCM: "LC_SENT_TO_BCM",
  LC_CONFIRMED: "LC_CONFIRMED",
  CHARGED: "CHARGED",
  READY_FOR_RECEPTION: "READY_FOR_RECEPTION",
} as const;
export type LetterOfCreditStatus =
  (typeof LETTER_OF_CREDIT_STATUS)[keyof typeof LETTER_OF_CREDIT_STATUS];
