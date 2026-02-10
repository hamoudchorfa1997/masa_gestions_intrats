import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/config";
import dbConnect from "@/lib/db";
import { Permission } from "@/types/permissions";

/**
 * Extended request with authenticated user session data
 */
export interface AuthenticatedApiRequest extends NextApiRequest {
  user?: {
    id: string;
    userName: string;
    fullName: string;
    email?: string;
    roleId: string;
    institutionId: string;
    permissions: string[];
  };
  method: string;
}

/**
 * Permission configuration for API route protecting
 */
interface PermissionConfig {
  /**
   * Single permission required (OR logic with other permissions)
   */
  permission?: Permission;

  /**
   * Multiple permissions with custom logic
   * - Array: OR logic by default, or AND if requireAll=true
   * - Object with method keys (GET, POST, etc): method-specific permissions
   */
  permissions?: Permission[] | { [method: string]: Permission | Permission[] };

  /**
   * If true, requires ALL permissions. If false (default), requires ANY permission.
   */
  requireAll?: boolean;

  /**
   * Allow unauthenticated requests to pass through
   */
  allowUnauthenticated?: boolean;

  /**
   * Custom permission check function for complex logic
   */
  customCheck?: (
    userId: string,
    req: AuthenticatedApiRequest,
  ) => Promise<boolean>;
}

/**
 * Check if user has required permissions based on config
 */
async function checkPermissionAccess(
  userPermissions: string[],
  config: PermissionConfig,
  method: string = "GET",
): Promise<boolean> {
  // Handle method-specific permissions
  if (
    config.permissions &&
    typeof config.permissions === "object" &&
    !Array.isArray(config.permissions)
  ) {
    const methodPermission = config.permissions[method.toUpperCase()];
    if (methodPermission) {
      if (Array.isArray(methodPermission)) {
        const checks = methodPermission.map((perm) =>
          userPermissions.includes(perm),
        );
        return config.requireAll ? checks.every(Boolean) : checks.some(Boolean);
      } else {
        return userPermissions.includes(methodPermission);
      }
    }
  }

  // Handle array of permissions
  if (config.permissions && Array.isArray(config.permissions)) {
    const checks = config.permissions.map((perm) =>
      userPermissions.includes(perm),
    );
    return config.requireAll ? checks.every(Boolean) : checks.some(Boolean);
  }

  // Handle single permission
  if (config.permission) {
    return userPermissions.includes(config.permission);
  }

  // No permission config means allow access
  return true;
}

/**
 * Middleware wrapper to protect API routes with permission checks
 *
 * @example
 * // Simple permission check
 * export default withPermission(handler, {
 *   permission: PERMISSIONS.USER.READ
 * });
 *
 * @example
 * // Multiple permissions (OR logic)
 * export default withPermission(handler, {
 *   permissions: [PERMISSIONS.USER.READ, PERMISSIONS.ADMIN.READ]
 * });
 *
 * @example
 * // Multiple permissions (AND logic)
 * export default withPermission(handler, {
 *   permissions: [PERMISSIONS.USER.READ, PERMISSIONS.USER.UPDATE],
 *   requireAll: true
 * });
 *
 * @example
 * // Method-specific permissions
 * export default withPermission(handler, {
 *   permissions: {
 *     GET: PERMISSIONS.USER.READ,
 *     POST: PERMISSIONS.USER.CREATE,
 *     PUT: PERMISSIONS.USER.UPDATE,
 *     DELETE: PERMISSIONS.USER.DELETE,
 *   }
 * });
 *
 * @example
 * // Custom check for row-level security
 * export default withPermission(handler, {
 *   permission: PERMISSIONS.USER.UPDATE,
 *   customCheck: async (userId, req) => {
 *     const targetUserId = req.query.id as string;
 *     return userId === targetUserId; // Only allow editing own user
 *   }
 * });
 */
export function withPermission(
  handler: (
    req: AuthenticatedApiRequest,
    res: NextApiResponse,
  ) => Promise<void>,
  config: PermissionConfig = {},
) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      await dbConnect();

      // If unauthenticated access is allowed, skip auth check
      if (config.allowUnauthenticated) {
        (req as AuthenticatedApiRequest).method = req.method || "GET";
        return handler(req as AuthenticatedApiRequest, res);
      }

      // Get session
      const session = await getServerSession(req, res, authOptions);

      if (!session?.user) {
        return res.status(401).json({
          error: "Unauthorized",
          message: "Authentication required. Please log in.",
          code: "AUTH_REQUIRED",
        });
      }

      // Attach user to request
      const authenticatedReq = req as AuthenticatedApiRequest;
      authenticatedReq.user = {
        id: (session.user as any).id,
        userName: (session.user as any).userName,
        fullName: (session.user as any).fullName,
        email: session.user.email || "",
        roleId: (session.user as any).roleId,
        institutionId: (session.user as any).institutionId,
        permissions: (session.user as any).permissions || [],
      };
      authenticatedReq.method = req.method || "GET";

      // Check permissions
      const hasPermission = await checkPermissionAccess(
        authenticatedReq.user.permissions,
        config,
        authenticatedReq.method,
      );

      let isAuthorized = hasPermission;

      // Run custom check if permission passed and custom check exists
      if (isAuthorized && config.customCheck) {
        isAuthorized = await config.customCheck(
          authenticatedReq.user.id,
          authenticatedReq,
        );
      }

      if (!isAuthorized) {
        return res.status(403).json({
          error: "Forbidden",
          message: "You don't have permission to access this resource.",
          code: "PERMISSION_DENIED",
        });
      }

      // All checks passed
      return handler(authenticatedReq, res);
    } catch (error) {
      console.error("API permission middleware error:", error);
      return res.status(500).json({
        error: "Internal Server Error",
        message: "An error occurred while processing your request.",
        code: "INTERNAL_ERROR",
      });
    }
  };
}

/**
 * Middleware wrapper for public endpoints that don't require authentication
 * Attaches user data if authenticated, but doesn't require it
 */
export function withOptionalPermission(
  handler: (
    req: AuthenticatedApiRequest,
    res: NextApiResponse,
  ) => Promise<void>,
  config: PermissionConfig = {},
) {
  return withPermission(handler, {
    ...config,
    allowUnauthenticated: true,
  });
}
