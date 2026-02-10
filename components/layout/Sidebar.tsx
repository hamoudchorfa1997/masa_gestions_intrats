import React, { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import { useRouter } from "next/router";
import Image from "next/image";
import { useSidebar } from "@/context/SidebarContext";
import { NAVBAR_ITEMS, NavItem } from "@/constants/menu";
import Restricted from "../restricted/Restricted";
import { PERMISSIONS } from "@/constants/permissions";

export const Sidebar = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { pathname, locale } = router;
  const { expandedItems, toggleExpanded } = useSidebar();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-expand menu if one of its children is the active route
  useEffect(() => {
    if (!mounted) return;

    (NAVBAR_ITEMS as NavItem[]).forEach((item) => {
      const hasActiveChild =
        item.children && item.children.some((child) => pathname === child.href);

      if (hasActiveChild && !expandedItems.includes(item.id)) {
        toggleExpanded(item.id);
      }
    });
  }, [pathname, mounted]);

  const borderClass = locale === "ar" ? "border-r-2" : "border-l-2";

  const handleMenuToggle = (itemId: string) => {
    // Close all other menus when opening one
    (NAVBAR_ITEMS as NavItem[]).forEach((item) => {
      if (
        item.children &&
        item.id !== itemId &&
        expandedItems.includes(item.id)
      ) {
        toggleExpanded(item.id);
      }
    });
    // Toggle the clicked menu
    toggleExpanded(itemId);
  };

  return (
    <div className="w-72 flex-shrink-0 bg-white rounded-md shadow-sm flex flex-col h-full">
      {/* Logo section */}
      <div className="flex flex-col items-center gap-6 mb-8 pt-10 px-4 flex-shrink-0">
        <Image src="/images/logo.png" alt="App Logo" width={80} height={80} />
        {mounted && (
          <span className="text-base sm:text-base text-center font-semibold">
            {t("app.title")}
          </span>
        )}
        <div className="border-b border-gray-300 w-4/5" />
      </div>

      {/* Navigation items */}
      <div className="flex-grow overflow-y-auto scrollbar-primary px-4">
        <div className="space-y-2">
          {mounted &&
            NAVBAR_ITEMS.map((item) => {
              const isMenuOpen = expandedItems.includes(item.id);
              const isItemActive = pathname === item.href;
              const hasActiveChild =
                item.children &&
                item.children.some((child) => pathname === child.href);
              const shouldHighlightParent = isItemActive || hasActiveChild;

              // Menu item with children
              if (item.children) {
                return (
                  <div key={item.id}>
                    <Restricted
                      permissions={
                        item.children
                          .map((child) => child.permission)
                          .filter(Boolean) as any
                      }
                    >
                      <button
                        onClick={() => handleMenuToggle(item.id)}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 px-2 py-3 text-sm font-medium transition-colors rounded",
                          shouldHighlightParent
                            ? `bg-gradient-to-r from-[rgba(106,154,11,0.17)] to-[rgba(255,255,255,0.17)] text-secondary ${borderClass} border-primary`
                            : "text-gray-500 hover:bg-gray-50 hover:text-gray-900",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <Image
                            src={item.icon}
                            alt={item.id}
                            width={20}
                            height={20}
                            className={cn(
                              "h-5 w-5",
                              shouldHighlightParent
                                ? "text-[#1A4D45]"
                                : "text-gray-400",
                            )}
                          />
                          {t(item.label)}
                        </div>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 transition-transform duration-200",
                            shouldHighlightParent
                              ? "text-[#1A4D45]"
                              : "text-gray-400",
                            isMenuOpen && "rotate-180",
                          )}
                        />
                      </button>
                    </Restricted>
                    {/* Children links */}
                    {isMenuOpen && (
                      <div className="pl-6 space-y-1 mt-1">
                        {item.children.map((child) => {
                          const isChildActive = pathname === child.href;
                          return (
                            <Restricted
                              permission={child.permission}
                              key={child.id}
                            >
                              <Link
                                href={child.href}
                                className={cn(
                                  "flex items-center gap-3 px-2 py-3 text-sm transition-colors rounded",
                                  isChildActive
                                    ? "bg-gradient-to-r from-[rgba(106,154,11,0.17)] to-[rgba(255,255,255,0.17)] text-secondary font-medium"
                                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900",
                                )}
                              >
                                <span className="w-3 h-3 bg-secondary rounded-full flex-shrink-0" />
                                {t(child.label)}
                              </Link>
                            </Restricted>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              // Regular link item
              return (
                <Restricted permission={item.permission} key={item.id}>
                  <Link
                    key={item.id}
                    href={item.href || "#"}
                    className={cn(
                      "flex items-center gap-3 px-2 py-3 text-sm font-medium transition-colors rounded",
                      isItemActive
                        ? `bg-gradient-to-r from-[rgba(106,154,11,0.17)] to-[rgba(255,255,255,0.17)] text-secondary ${borderClass} border-primary`
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900",
                    )}
                  >
                    <Image
                      src={item.icon}
                      alt={item.id}
                      width={20}
                      height={20}
                      className={cn(
                        "h-5 w-5",
                        shouldHighlightParent
                          ? "text-[#1A4D45]"
                          : "text-gray-400",
                      )}
                    />
                    {t(item.label)}
                  </Link>
                </Restricted>
              );
            })}
        </div>
      </div>
    </div>
  );
};
