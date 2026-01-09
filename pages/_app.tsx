import "./../styles/globals.css";
import { appWithTranslation } from "next-i18next";
// import { AuthProvider } from "@/components/providers";
import type { AppProps } from "next/app";
// import type { Session } from "next-auth";
import type { NextComponentType } from "next";
import type { ReactElement, ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { Inter, Cairo } from "next/font/google";
import NProgress from "nprogress";
import "nprogress/nprogress.css";
import { SessionProvider } from "next-auth/react";
import { SidebarProvider } from "@/context/SidebarContext";
import { LayoutProvider } from "@/context/LayoutContext";
import AppLayout from "@/components/layout/AppLayout";

const raleway = Inter({
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
  fallback: [
    "system-ui",
    "-apple-system",
    "BlinkMacSystemFont",
    "Segoe UI",
    "Roboto",
    "sans-serif",
  ],
  adjustFontFallback: false,
});

const cairo = Cairo({
  subsets: ["arabic"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  fallback: [
    "system-ui",
    "-apple-system",
    "BlinkMacSystemFont",
    "Segoe UI",
    "Roboto",
    "sans-serif",
  ],
  adjustFontFallback: false,
});

type NextPageWithLayout = NextComponentType & {
  getLayout?: (page: ReactElement) => ReactNode;
};

type AppPropsWithAuth = AppProps & {
  Component: NextPageWithLayout;
  pageProps: {
    // session?: Session;
  };
};

// Helper to detect network errors
const isNetworkError = (error: unknown): boolean => {
  if (error instanceof Error) {
    const errorMessage = error.message.toLowerCase();
    const errorString = error.toString().toLowerCase();

    return (
      errorMessage.includes("etimedout") ||
      errorMessage.includes("econnrefused") ||
      errorMessage.includes("network") ||
      errorMessage.includes("fetch failed") ||
      errorMessage.includes("failed to fetch") ||
      errorMessage.includes("mongoserverselectionerror") ||
      errorString.includes("network error") ||
      errorString.includes("timeout") ||
      errorString.includes("enotfound")
    );
  }
  return false;
};

function MyApp({
  Component,
  pageProps: { session, ...pageProps },
}: AppPropsWithAuth) {
  const router = useRouter();
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => {
          // Don't retry on network errors
          if (isNetworkError(error)) {
            return false;
          }
          // Retry other errors up to 2 times
          return failureCount < 2;
        },
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      },
    },
  });

  // Configure NProgress
  useEffect(() => {
    NProgress.configure({ showSpinner: false });

    const handleStart = () => NProgress.start();
    const handleStop = () => NProgress.done();

    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleStop);
    router.events.on("routeChangeError", handleStop);

    return () => {
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleStop);
      router.events.off("routeChangeError", handleStop);
    };
  }, [router]);

  // Apply font and direction based on locale
  useEffect(() => {
    const html = document.documentElement;

    // Set direction and language
    if (router.locale === "ar") {
      html.setAttribute("dir", "rtl");
      html.setAttribute("lang", "ar");
      html.classList.add("font-cairo");
      html.classList.remove("font-inter");
    } else {
      html.setAttribute("dir", "ltr");
      html.setAttribute("lang", "fr");
      html.classList.add("font-inter");
      html.classList.remove("font-cairo");
    }
  }, [router.locale]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* <AuthProvider session={session}> */}
      <style jsx global>{`
        html.font-inter {
          font-family: ${raleway.style.fontFamily} !important;
        }
        html.font-cairo {
          font-family: ${cairo.style.fontFamily} !important;
        }
        html.font-cairo * {
          font-family: ${cairo.style.fontFamily} !important;
        }

        /* NProgress custom styling */
        #nprogress .bar {
          background: #006a3a !important;
          height: 5px !important;
        }
      `}</style>
      <SessionProvider session={session}>
        <LayoutProvider>
          <SidebarProvider>
            {Component.getLayout ? (
              Component.getLayout(<Component {...pageProps} />)
            ) : (
              <AppLayout>
                <Component {...pageProps} />
              </AppLayout>
            )}
          </SidebarProvider>
        </LayoutProvider>
      </SessionProvider>
      <Toaster />
      {/* </AuthProvider> */}
    </QueryClientProvider>
  );
}

export default appWithTranslation(MyApp);
