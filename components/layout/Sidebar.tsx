import React, { useEffect, useState } from "react";
import {
  FileText,
  ClipboardList,
  Building2,
  BookOpen,
  Users,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import { useRouter } from "next/router";
import Image from "next/image";
import { useSidebar } from "@/context/SidebarContext";

import { NAVBAR_ITEMS } from "@/constants/menu";

interface ChildItem {
  id: string;
  label: string;
  href: string;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType;
  href: string;
  children?: ChildItem[];
}

interface SidebarItemProps {
  icon: React.ReactElement;
  label: string;
  isActive?: boolean;
  href?: string;
  onClick?: () => void;
  hasChildren?: boolean;
  isExpanded?: boolean;
  children?: ChildItem[];
  pathname?: string;
  onToggleExpand?: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon,
  label,
  isActive,
  href,
  onClick,
  hasChildren,
  isExpanded,
  children,
  pathname,
  onToggleExpand,
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale } = router;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Determine border direction - use 'border-l-2' as default during SSR
  const borderClass = mounted && locale === "ar" ? "border-r-2" : "border-l-2";

  if (hasChildren) {
    const handleClick = () => {
      // Toggle expansion state
      onToggleExpand?.();
      // Always navigate to parent href when clicking
      if (href) {
        router.push(href);
      }
    };

    return (
      <div>
        <button
          onClick={handleClick}
          className={cn(
            "flex w-full items-center gap-3 px-2 py-3 text-sm font-medium transition-colors justify-between",
            isActive
              ? `bg-gradient-to-r from-[rgba(106,154,11,0.17)] to-[rgba(255,255,255,0.17)] text-secondary ${borderClass} border-primary`
              : "bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-900"
          )}>
          <div className="flex items-center gap-3">
            {React.cloneElement(icon as any, {
              className: cn(
                "h-5 w-5",
                isActive ? "text-[#1A4D45]" : "text-gray-400"
              ),
            })}
            {label}
          </div>
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              isActive ? "text-[#1A4D45]" : "text-gray-400",
              isExpanded && "rotate-180"
            )}
          />
        </button>
        {isExpanded && children && (
          <div className="pl-6 space-y-1">
            {children.map((child) => {
              const isChildActive = pathname === child.href;
              return (
                <Link
                  key={child.id}
                  href={child.href}
                  className={cn(
                    "flex w-full items-center gap-3 px-2 py-3 my-1 text-sm transition-colors",
                    isChildActive
                      ? "bg-gradient-to-r from-[rgba(106,154,11,0.17)] to-[rgba(255,255,255,0.17)] text-secondary font-medium"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  )}>
                  <span className="w-3 h-3 bg-secondary rounded-full" />
                  {t(child.label)}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return href ? (
    <Link
      href={href}
      className={cn(
        "flex w-full items-center gap-3 px-2 py-3 text-sm font-medium transition-colors",
        isActive
          ? `bg-gradient-to-r from-[rgba(106,154,11,0.17)] to-[rgba(255,255,255,0.17)] text-secondary ${borderClass} border-primary`
          : "bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-900"
      )}>
      {React.cloneElement(icon as any, {
        className: cn("h-5 w-5", isActive ? "text-[#1A4D45]" : "text-gray-400"),
      })}
      {label}
    </Link>
  ) : (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 px-2 py-3 text-sm font-medium transition-colors",
        isActive
          ? `bg-gradient-to-r from-[rgba(106,154,11,0.17)] to-[rgba(255,255,255,0.17)] text-secondary ${borderClass} border-primary`
          : ""
      )}>
      {React.cloneElement(icon as any, {
        className: cn("h-5 w-5", isActive ? "text-[#1A4D45]" : "text-gray-400"),
      })}
      {label}
    </button>
  );
};

export const Sidebar = () => {
  const { t } = useTranslation();
  const { pathname } = useRouter();
  const { expandedItems, toggleExpanded } = useSidebar();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  console.log("Current pathname:", pathname);

  // Check if a path is active - either the item itself or any of its children
  const isItemActive = (item: NavItem): boolean => {
    if (pathname === item.href) return true;
    if (item.children) {
      return item.children.some((child) => pathname === child.href);
    }
    return false;
  };

  // Auto-expand items if their children are the current path
  React.useEffect(() => {
    (NAVBAR_ITEMS as NavItem[]).forEach((item) => {
      if (
        item.children &&
        item.children.some((child) => pathname === child.href)
      ) {
        if (!expandedItems.includes(item.id)) {
          toggleExpanded(item.id);
        }
      }
    });
  }, [pathname, expandedItems, toggleExpanded]);

  // Handle toggling parent items - close others when opening one
  const handleItemToggle = (itemId: string, hasChildren: boolean) => {
    if (hasChildren) {
      // Close all other items with children
      (NAVBAR_ITEMS as NavItem[]).forEach((item) => {
        if (
          item.children &&
          item.id !== itemId &&
          expandedItems.includes(item.id)
        ) {
          toggleExpanded(item.id);
        }
      });
    }
    // Toggle the current item
    toggleExpanded(itemId);
  };

  return (
    <div className="w-64 flex-shrink-0 bg-white rounded-md shadow-sm flex flex-col h-full">
      {/* logo with app title */}
      <div className="flex flex-col items-center gap-6 mb-8 pt-20 px-4 flex-shrink-0">
        <Image src="/images/logo.png" alt="App Logo" width={100} height={100} />
        {mounted && (
          <span className="text-base sm:text-lg text-center font-semibold">
            {t("app.title")}
          </span>
        )}
        <div className="border-b border-gray-300 w-4/5" />
      </div>
      <div className="flex-grow overflow-y-auto scrollbar-primary px-4">
        <div className="space-y-2">
          {mounted &&
            (NAVBAR_ITEMS as NavItem[]).map((item) => {
              const isActive = isItemActive(item);
              const isExpanded = expandedItems.includes(item.id);

              return (
                <SidebarItem
                  key={item.id}
                  icon={React.createElement(item.icon)}
                  label={t(item.label)}
                  isActive={isActive}
                  href={item.href}
                  hasChildren={!!item.children}
                  isExpanded={isExpanded}
                  children={item.children}
                  pathname={pathname}
                  onToggleExpand={() => {
                    handleItemToggle(item.id, !!item.children);
                  }}
                />
              );
            })}
        </div>
      </div>
    </div>
  );
};
