import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { User } from "@/types/users";
import { useLayoutConfig } from "@/context/LayoutContext";

export interface AppLayoutConfig {
  headerTitle?: string | ((t: (key: string) => string) => string);
  headerDescription?: string | ((t: (key: string) => string) => string);
  isHomePage?: boolean;
  onLogout?: () => void;
  requireAuth?: boolean;
  backgroundImage?: string;
  isFullWidth?: boolean;
  isBackgroundGradient?: boolean;
  backgroundColor?: string;
  isDashboardPage?: boolean;
}

export interface AppPageProps {
  user: User | undefined;
}

export function withAppLayout<T extends AppPageProps>(config: AppLayoutConfig) {
  const {
    headerTitle,
    headerDescription,
    isHomePage = false,
    onLogout,
    requireAuth = false,
    backgroundImage,
    isFullWidth = false,
    backgroundColor,
    isBackgroundGradient = false,
    isDashboardPage = false,
  } = config;

  return function WrappedComponent(Component: React.ComponentType<T>) {
    const AppLayoutWrapper: React.FC = (props) => {
      const { t } = useTranslation();
      const [user] = useState<User | undefined>();
      const [loading, setLoading] = useState(true);
      const [mounted, setMounted] = useState(false);
      const router = useRouter();
      const setLayoutConfig = useLayoutConfig();

      useEffect(() => {
        // Set mounted state
        const timer = setTimeout(() => {
          setMounted(true);
          // Simulate auth check - replace with real auth logic
          setLoading(false);
        }, 0);
        return () => clearTimeout(timer);
      }, []);

      // Update layout config whenever it changes
      useEffect(() => {
        if (mounted) {
          setLayoutConfig({
            headerTitle:
              typeof headerTitle === "function"
                ? headerTitle(t)
                : t(headerTitle || ""),
            headerDescription:
              typeof headerDescription === "function"
                ? headerDescription(t)
                : headerDescription,
            isHomePage,
            backgroundImage,
            isFullWidth,
            isBackgroundGradient,
            backgroundColor,
            isDashboardPage,
          });
        }
      }, [
        t,
        headerTitle,
        headerDescription,
        isHomePage,
        backgroundImage,
        isFullWidth,
        isBackgroundGradient,
        backgroundColor,
        isDashboardPage,
        mounted,
        setLayoutConfig,
      ]);

      useEffect(() => {
        if (requireAuth && mounted && !loading && !user) {
          router.push("/auth/login");
        }
      }, [mounted, loading, user, router, requireAuth]);

      if (requireAuth) {
        if (loading || !mounted) {
          return (
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
              </div>
            </div>
          );
        }

        if (!user) {
          return (
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-gray-600">
                  Redirection vers la connexion...
                </p>
              </div>
            </div>
          );
        }
      }

      if (!mounted) {
        return (
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
            </div>
          </div>
        );
      }

      return <Component {...(props as T)} user={user} />;
    };

    AppLayoutWrapper.displayName = `withAppLayout(${
      Component.displayName || Component.name
    })`;

    return AppLayoutWrapper;
  };
}
