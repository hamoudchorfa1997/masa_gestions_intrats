/**
 * API Middleware & Types - Central Export Point
 *
 * Import from this file for convenient access to all permission middleware utilities:
 *
 * import { withPermission, AuthenticatedApiRequest } from "@/lib/api";
 */

export {
  withPermission,
  withOptionalPermission,
  type AuthenticatedApiRequest,
} from "./middleware";
