import {
  LETTER_OF_CREDIT_STATUS,
  LetterOfCreditStatus,
} from "@/constants/status";
import { PERMISSIONS } from "@/constants/permissions";

/**
 * Defines the allowed status transitions for Letter of Credit
 * Each status maps to an array of possible next statuses
 */
export const LETTER_OF_CREDIT_TRANSITIONS: Record<
  LetterOfCreditStatus,
  LetterOfCreditStatus[]
> = {
  [LETTER_OF_CREDIT_STATUS.INITIAL]: [LETTER_OF_CREDIT_STATUS.SENT_TO_MFP],
  [LETTER_OF_CREDIT_STATUS.SENT_TO_MFP]: [
    LETTER_OF_CREDIT_STATUS.APPROVED_MF,
    LETTER_OF_CREDIT_STATUS.REJECTED_MF,
  ],
  [LETTER_OF_CREDIT_STATUS.APPROVED_MF]: [
    LETTER_OF_CREDIT_STATUS.LC_SENT_TO_BCM,
  ],
  [LETTER_OF_CREDIT_STATUS.REJECTED_MF]: [], // Terminal state
  [LETTER_OF_CREDIT_STATUS.LC_SENT_TO_BCM]: [
    LETTER_OF_CREDIT_STATUS.LC_CONFIRMED,
  ],
  [LETTER_OF_CREDIT_STATUS.LC_CONFIRMED]: [LETTER_OF_CREDIT_STATUS.CHARGED],
  [LETTER_OF_CREDIT_STATUS.CHARGED]: [
    LETTER_OF_CREDIT_STATUS.READY_FOR_RECEPTION,
  ],
  [LETTER_OF_CREDIT_STATUS.READY_FOR_RECEPTION]: [], // Terminal state
};

/**
 * Maps each status transition to the required permission
 */
export const TRANSITION_PERMISSIONS: Record<
  LetterOfCreditStatus,
  string | null
> = {
  [LETTER_OF_CREDIT_STATUS.INITIAL]: null, // Initial status, no permission needed
  [LETTER_OF_CREDIT_STATUS.SENT_TO_MFP]: PERMISSIONS.LETTRE_CREDIT.SEND_TO_MFP,
  [LETTER_OF_CREDIT_STATUS.APPROVED_MF]: PERMISSIONS.LETTRE_CREDIT.APPROVE_MF,
  [LETTER_OF_CREDIT_STATUS.REJECTED_MF]: PERMISSIONS.LETTRE_CREDIT.REJECT_MF,
  [LETTER_OF_CREDIT_STATUS.LC_SENT_TO_BCM]:
    PERMISSIONS.LETTRE_CREDIT.SEND_LC_TO_BCM,
  [LETTER_OF_CREDIT_STATUS.LC_CONFIRMED]: PERMISSIONS.LETTRE_CREDIT.CONFIRM_LC,
  [LETTER_OF_CREDIT_STATUS.CHARGED]: PERMISSIONS.LETTRE_CREDIT.MARK_AS_CHARGED,
  [LETTER_OF_CREDIT_STATUS.READY_FOR_RECEPTION]:
    PERMISSIONS.LETTRE_CREDIT.MARK_READY_FOR_RECEPTION,
};

/**
 * Validates if a status transition is allowed
 */
export function isTransitionAllowed(
  currentStatus: LetterOfCreditStatus,
  newStatus: LetterOfCreditStatus,
): boolean {
  const allowedTransitions = LETTER_OF_CREDIT_TRANSITIONS[currentStatus] || [];
  return allowedTransitions.includes(newStatus);
}

/**
 * Gets the required permission for transitioning to a new status
 */
export function getTransitionPermission(
  newStatus: LetterOfCreditStatus,
): string | null {
  return TRANSITION_PERMISSIONS[newStatus];
}

/**
 * Gets all possible next statuses from current status
 */
export function getNextStatuses(
  currentStatus: LetterOfCreditStatus,
): LetterOfCreditStatus[] {
  return LETTER_OF_CREDIT_TRANSITIONS[currentStatus] || [];
}

/**
 * Checks if a user has permission to transition to a new status
 */
export function canUserTransition(
  userPermissions: string[],
  newStatus: LetterOfCreditStatus,
): boolean {
  const requiredPermission = getTransitionPermission(newStatus);
  if (!requiredPermission) return true; // No permission required
  return userPermissions.includes(requiredPermission);
}

/**
 * Validates a status transition and returns error if invalid
 */
export function validateTransition(
  currentStatus: LetterOfCreditStatus,
  newStatus: LetterOfCreditStatus,
  userPermissions: string[],
): { valid: boolean; error?: string } {
  // Check if transition is allowed
  if (!isTransitionAllowed(currentStatus, newStatus)) {
    return {
      valid: false,
      error: `Transition from ${currentStatus} to ${newStatus} is not allowed`,
    };
  }

  // Check if user has permission
  if (!canUserTransition(userPermissions, newStatus)) {
    const requiredPermission = getTransitionPermission(newStatus);
    return {
      valid: false,
      error: `Missing required permission: ${requiredPermission}`,
    };
  }

  return { valid: true };
}

/**
 * Gets available actions for a letter of credit based on current status and user permissions
 */
export function getAvailableActions(
  currentStatus: LetterOfCreditStatus,
  userPermissions: string[],
): Array<{
  status: LetterOfCreditStatus;
  permission: string | null;
  allowed: boolean;
}> {
  const nextStatuses = getNextStatuses(currentStatus);

  return nextStatuses.map((status) => ({
    status,
    permission: getTransitionPermission(status),
    allowed: canUserTransition(userPermissions, status),
  }));
}
