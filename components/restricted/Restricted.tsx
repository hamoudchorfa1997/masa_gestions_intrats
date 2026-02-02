import React, { ReactNode, useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { Lock, AlertTriangle, RefreshCw } from "lucide-react";
import { Permission } from "@/types/permissions";

interface RestrictedProps {
  children: ReactNode;
  permission?: Permission;
  permissions?: Permission[];
  fallback?: ReactNode;
  showFallback?: boolean;
  requireAll?: boolean;
  gracePeriodMs?: number;
  enableRetry?: boolean;
  unauthenticatedTitle?: string;
  unauthenticatedMessage?: string;
  accessDeniedTitle?: string;
  accessDeniedMessage?: string;
}

// Simple cache for permissions
const permissionCache = new Map<
  string,
  {
    permissions: Permission[];
    roles: string[];
    timestamp: number;
    hasAccess: boolean;
  }
>();

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const DEFAULT_GRACE_PERIOD = 3000; // 3 seconds

// Helper function to check permissions
const checkPermissions = (
  userPermissions: Permission[],
  userRoles: string[],
  permission?: Permission,
  permissions?: Permission[],
  requireAll: boolean = false,
): boolean => {
  // Super admin shortcut
  if (
    userRoles.includes("root") ||
    userRoles.includes("super_admin") ||
    userRoles.includes("admin")
  ) {
    return true;
  }

  // If no specific permissions required, allow access
  if (!permission && (!permissions || permissions.length === 0)) {
    return true;
  }

  if (permissions && permissions.length > 0) {
    const permissionChecks = permissions.map((perm) =>
      userPermissions.includes(perm),
    );
    return requireAll
      ? permissionChecks.every(Boolean)
      : permissionChecks.some(Boolean);
  } else if (permission) {
    return userPermissions.includes(permission);
  }

  return false;
};

export const Restricted: React.FC<RestrictedProps> = ({
  children,
  permission,
  permissions,
  fallback = null,
  showFallback = false,
  requireAll = false,
  gracePeriodMs = DEFAULT_GRACE_PERIOD,
  enableRetry = true,
  unauthenticatedTitle = "Authentication Required",
  unauthenticatedMessage = "Please log in to access this content.",
  accessDeniedTitle = "Access Restricted",
  accessDeniedMessage = "You don't have the required permissions to access this content.",
}) => {
  const { data: session, status, update } = useSession();
  const [isInGracePeriod, setIsInGracePeriod] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const gracePeriodTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (gracePeriodTimerRef.current) {
        clearTimeout(gracePeriodTimerRef.current);
      }
    };
  }, []);

  if (status === "loading") {
    return showFallback ? fallback || <LoadingFallback /> : null;
  }

  if (!session?.user) {
    return showFallback
      ? fallback || (
          <UnauthenticatedFallback
            title={unauthenticatedTitle}
            message={unauthenticatedMessage}
          />
        )
      : null;
  }

  const sessionUser = session.user as any;
  const userRoles = sessionUser.roles || [];
  const userPermissions = sessionUser.permissions || [];
  const userId = sessionUser._id || sessionUser.id;

  console.log("user permissions:", userPermissions);

  // Check if permissions look valid
  const hasValidPermissions =
    userPermissions.length > 0 ||
    userRoles.some((role: string) =>
      ["root", "super_admin", "admin"].includes(role),
    );

  // Check current permissions
  const hasPermission = checkPermissions(
    userPermissions,
    userRoles,
    permission,
    permissions,
    requireAll,
  );

  // Handle permission caching and grace period
  if (userId) {
    if (hasValidPermissions) {
      // Cache valid permissions
      permissionCache.set(userId, {
        permissions: userPermissions,
        roles: userRoles,
        timestamp: Date.now(),
        hasAccess: hasPermission,
      });
    } else {
      // Check cache if permissions seem invalid
      const cached = permissionCache.get(userId);
      if (
        cached &&
        Date.now() - cached.timestamp < CACHE_DURATION &&
        cached.hasAccess
      ) {
        // Start grace period if not already started
        if (!isInGracePeriod) {
          setIsInGracePeriod(true);
          gracePeriodTimerRef.current = setTimeout(() => {
            setIsInGracePeriod(false);
            // Auto-retry session refresh
            if (enableRetry && retryCount < 3) {
              setRetryCount((prev) => prev + 1);
              update();
            }
          }, gracePeriodMs);
        }
        // Allow access during grace period
        return <>{children}</>;
      }
    }
  }

  // Handle retry logic
  const handleRetry = () => {
    if (enableRetry && retryCount < 3) {
      setRetryCount((prev) => prev + 1);
      update();
    }
  };

  if (!hasPermission) {
    // Show loading during grace period
    if (isInGracePeriod) {
      return showFallback
        ? fallback || <LoadingFallback message="Refreshing permissions..." />
        : null;
    }

    return showFallback
      ? fallback || (
          <AccessDeniedFallback
            title={accessDeniedTitle}
            message={accessDeniedMessage}
            enableRetry={enableRetry && retryCount < 3}
            onRetry={handleRetry}
            retryCount={retryCount}
          />
        )
      : null;
  }

  return <>{children}</>;
};

// Fallback components
export const LoadingFallback: React.FC<{ message?: string }> = ({
  message = "Loading...",
}) => (
  <div className="flex items-center justify-center p-8">
    <div className="flex items-center space-x-3 text-gray-500">
      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
      <span className="text-sm">{message}</span>
    </div>
  </div>
);

export const UnauthenticatedFallback: React.FC<{
  title?: string;
  message?: string;
}> = ({
  title = "Authentication Required",
  message = "Please log in to access this content.",
}) => (
  <div className="flex items-center justify-center p-8">
    <div className="text-center">
      <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
        <Lock className="h-6 w-6 text-red-600" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  </div>
);

export const AccessDeniedFallback: React.FC<{
  title?: string;
  message?: string;
  enableRetry?: boolean;
  onRetry?: () => void;
  retryCount?: number;
}> = ({
  title = "Access Denied",
  message = "You don't have the required permissions to access this content.",
  enableRetry = false,
  onRetry,
  retryCount = 0,
}) => (
  <div className="flex items-center justify-center p-8">
    <div className="text-center max-w-md">
      <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-6">
        <AlertTriangle className="h-8 w-8 text-red-600" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-3">{title}</h3>
      <p className="text-sm text-gray-600 mb-6">{message}</p>

      {enableRetry && onRetry && (
        <div className="space-y-3">
          <p className="text-xs text-gray-500">
            This might be a temporary issue. You can try refreshing your
            permissions.
          </p>
          <button
            onClick={onRetry}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={retryCount >= 3}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {retryCount > 0 ? `Retry (${retryCount}/3)` : "Retry"}
          </button>
        </div>
      )}
    </div>
  </div>
);

export default Restricted;
