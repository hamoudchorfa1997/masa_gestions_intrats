import React, { useState, useEffect } from "react";
import { User } from "@/types/users";
import { useRouter } from "next/router";
import { Toaster } from "@/components/ui/toaster";
import OfflineIndicator from "@/components/layout/OfflineIndicator";
import { useTranslation } from "next-i18next";
import Image from "next/image";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem as BreadcrumbItemComponent,
  BreadcrumbLink,
} from "@/components/ui/breadcrumb";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLayout } from "@/context/LayoutContext";

interface AppLayoutProps {
  children: React.ReactNode;
  headerTitle?: string;
  headerDescription?: string;
  isHomePage?: boolean;
  user?: User;
  onLogout?: () => void;
  backgroundImage?: string;
  isFullWidth?: boolean;
  background?: string;
  isBackgroundGradient?: boolean;
  isDashboardPage?: boolean;
}

const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  headerTitle,
  headerDescription,
  isHomePage = false,
  user,
  onLogout,
  backgroundImage = "/images/background-default.png",
  isFullWidth = false,
  isBackgroundGradient = false,
  background,
  isDashboardPage = false,
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale } = router;
  const layoutConfig = useLayout();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Use config from context if available, otherwise fall back to props
  const title = layoutConfig.headerTitle || headerTitle;
  const description = layoutConfig.headerDescription || headerDescription;
  const bgImage = layoutConfig.backgroundImage || backgroundImage;
  const isFullW = layoutConfig.isFullWidth || isFullWidth;
  const isBgGradient =
    layoutConfig.isBackgroundGradient || isBackgroundGradient;
  const isDashboard = layoutConfig.isDashboardPage || isDashboardPage;
  const isHome = layoutConfig.isHomePage || isHomePage;

  // Determine direction - use 'ltr' as default during SSR to prevent hydration mismatch
  const dir = mounted && locale === "ar" ? "rtl" : "ltr";
  return (
    <div
      className="min-h-screen bg-gray-100"
      dir={dir}
      suppressHydrationWarning>
      <Toaster />
      <OfflineIndicator />
      <div
        className={`absolute top-0 left-0 right-0 overflow-hidden h-64 w-full`}>
        {bgImage && (
          <Image
            src={bgImage}
            alt="Background Image"
            fill
            className="object-cover object-center"
            priority
          />
        )}
        <div
          className={`absolute top-0 right-0 h-full w-full `}
          style={{
            background:
              mounted && locale === "ar"
                ? "linear-gradient(90deg, rgb(1, 62, 1) 22.4%,  rgba(0, 62, 0, 0.31) 68.52%)"
                : `linear-gradient(90deg, rgba(0, 62, 0, 0.31) 22.4%, #013E01 68.52%)`,
          }}
          suppressHydrationWarning
        />
      </div>
      <div className="px-6 flex gap-5 relative py-6 min-h-screen">
        <Sidebar />
        <div className="flex-grow flex flex-col z-10 w-full">
          <Header />
          <main
            className={`relative z-20  bg-white/70 flex-grow px-6 py-8 md:py-12 lg:py-16 rounded-xl shadow-lg`}>
            <div className={`relative z-20 w-full top-0 sm:-top-4`}>
              <h2 className="text-primary text-xl sm:text-4xl font-semibold">
                {title}
              </h2>
            </div>
            <div className="bg-white rounded-xl h-full p-10">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default React.memo(AppLayout);
