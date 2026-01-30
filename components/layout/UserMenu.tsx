"use client";

import React, { useRef, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { User, ChevronDown, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const UserMenu: React.FC = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: session } = useSession();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  const handleLogout = async () => {
    console.log("Initiating logout...");
    try {
      setIsLoggingOut(true);
      // Clear localStorage first
      if (typeof window !== "undefined") {
        localStorage.clear();
        sessionStorage.clear();
      }
      // Sign out and redirect
      const result = await signOut({
        redirect: true,
        callbackUrl: "/auth/login",
      });
      console.log("Sign out result:", result);
    } catch (error) {
      console.error("Logout error:", error);
      setIsLoggingOut(false);
      // Fallback redirect
      if (typeof window !== "undefined") {
        window.location.href = "/auth/login";
      }
    }
  };
  const handleProfile = () => {
    setIsDropdownOpen(false);
    router.push("/administration/utilisateurs/profile");
  };
  if (!session?.user) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
      >
        <div className="w-8 h-8 rounded-full bg-[#1e293b] text-white flex items-center justify-center">
          <span className="text-xs font-semibold">
            {session.user.name?.[0]?.toUpperCase() || (
              <User className="w-4 h-4" />
            )}
          </span>
        </div>
        <span className="text-sm font-medium text-gray-700 hidden sm:block">
          {session.user.name}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
            isDropdownOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {isDropdownOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute ltr:right-0 rtl:left-0 top-full mt-2 w-48 bg-white rounded-lg border border-gray-100 shadow-lg overflow-hidden z-50 py-1"
          >
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
              <p className="text-sm font-medium text-gray-900 truncate">
                {session.user.name}
              </p>
              <p className="text-xs text-gray-500 truncate mt-0.5">
                {session.user.email}
              </p>
            </div>
            <button
              onClick={handleProfile}
              // disabled={isLoggingOut}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-black-600 hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <User className="w-4 h-4" />
              {t("auth.profile")}
            </button>
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogOut className="w-4 h-4" />
              {isLoggingOut ? `${t("auth.logout")}...` : t("auth.logout")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserMenu;
