import React, { useState, useEffect } from "react";
import { User } from "@/types/users";
import { useRouter } from "next/router";
import { Toaster } from "react-hot-toast";
// import { Toaster } from "@/components/ui/toaster";

import OfflineIndicator from "@/components/layout/OfflineIndicator";
import { useTranslation } from "next-i18next";
import Image from "next/image";
import Header from "@/components/layout/Header";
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
  backgroundImage,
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

  const title = layoutConfig.headerTitle || headerTitle;

  const isRTL = mounted && locale === "ar";
  const dir = isRTL ? "rtl" : "ltr";

  return (
    <div
      className="h-screen bg-gray-100 overflow-hidden"
      dir={dir}
      suppressHydrationWarning
    >
      <Toaster position="top-center" reverseOrder={false} />
      <OfflineIndicator />
      <div
        className={`absolute top-0 left-0 right-0 overflow-hidden h-64 w-full`}
      >
        <div className="relative w-full h-full">
          <Image
            src="/images/background-default.png"
            alt="Background Image"
            fill
            unoptimized
            className="object-cover object-center"
            priority
          />
        </div>

        <div
          className={`absolute top-0 right-0 h-full w-full `}
          style={{
            background: isRTL
              ? "linear-gradient(90deg, rgb(1, 62, 1) 22.4%,  rgba(0, 62, 0, 0.31) 68.52%)"
              : "linear-gradient(90deg, rgba(0, 62, 0, 0.31) 22.4%, #013E01 68.52%)",
          }}
          suppressHydrationWarning
        />
      </div>
      <div className="px-6 flex gap-5 relative py-6 h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-grow flex flex-col z-10 w-full h-full overflow-hidden">
          <Header />
          <main
            className={`relative z-20  bg-white/70 flex-grow px-6 py-8 md:py-12 lg:py-16 rounded-xl shadow-lg overflow-hidden`}
          >
            <div className={`relative z-20 w-full top-0 sm:-top-4`}>
              <h2 className="text-primary text-xl sm:text-4xl font-semibold">
                {title}
              </h2>
            </div>
            <div className="bg-white rounded-xl h-full p-10 overflow-y-auto scrollbar-primary">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default React.memo(AppLayout);
