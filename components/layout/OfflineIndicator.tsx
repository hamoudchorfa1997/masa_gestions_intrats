import React, { useEffect, useState } from "react";
import { WifiOff, Wifi } from "lucide-react";
import { useTranslation } from "react-i18next";

interface OfflineIndicatorProps {
  className?: string;
  showOnlineStatus?: boolean;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  className = "",
  showOnlineStatus = false,
}) => {
  const { t } = useTranslation();
  const [isOnline, setIsOnline] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Set initial status
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Don't render during SSR to avoid hydration issues
  if (!mounted) {
    return null;
  }

  // Only show when offline (unless showOnlineStatus is true)
  if (isOnline && !showOnlineStatus) {
    return null;
  }

  return (
    <div
      className={`
        fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg transition-all duration-300
        ${
          isOnline
            ? "bg-green-100 text-green-800 border border-green-200"
            : "bg-red-100 text-red-800 border border-red-200"
        }
        ${className}
      `}>
      <div className="flex items-center gap-2 text-sm font-medium">
        {isOnline ? (
          <>
            <Wifi className="w-4 h-4" />
            <span>{t("network.online")}</span>
          </>
        ) : (
          <>
            <WifiOff className="w-4 h-4" />
            <span>{t("network.offline")}</span>
          </>
        )}
      </div>
    </div>
  );
};

export default OfflineIndicator;
