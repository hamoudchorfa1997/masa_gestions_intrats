// components/Layout/Header.tsx
import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { RiMenu5Line } from "react-icons/ri";
import LanguageSwitcher from "@/components/common/LanguageSwitcher";
import { signOut, useSession } from "next-auth/react";
import UserMenu from "@/components/layout/UserMenu";
import { motion, AnimatePresence } from "framer-motion";
import { FaUser } from "react-icons/fa";
import { IoNotifications } from "react-icons/io5";

const Header: React.FC = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [expandedMobileItem, setExpandedMobileItem] = useState<string | null>(
    null,
  );
  const [mounted, setMounted] = useState(false);

  const { data: session } = useSession();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleDropdownEnter = (label: string) => {
    setActiveDropdown(label);
  };

  const handleDropdownLeave = () => {
    setActiveDropdown(null);
  };

  return (
    <header className="shadow-sm sticky top-0 z-50">
      <div className="relative">
        <div className="relative -top-4 flex items-center justify-end py-4">
          <div className="relative">
            <LanguageSwitcher showShortLocal />
          </div>
          {session?.user ? (
            <UserMenu />
          ) : (
            <div className="ml-4 flex items-center gap-1  hover:bg-white/10 rounded-md px-2 py-1 text-inherit">
              <FaUser className="inline-block w-5 h-5 text-white" />
              <Link href="/auth/login">
                <button className="text-white py-1 text-sm font-semibold transition-colors">
                  {mounted && t("auth.login")}
                </button>
              </Link>
            </div>
          )}
          <button className="hover:bg-white/10 rounded-md px-2 py-1 text-inherit">
            <IoNotifications className="inline-block w-5 h-5 text-white" />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden text-primary"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <RiMenu5Line className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-white border-t border-gray-200 shadow-lg overflow-hidden"
          >
            <nav className="container mx-auto py-4 px-4">
              <ul className="flex flex-col gap-3 pb-2">
                <li className="pt-2 border-t border-gray-200">
                  {mounted && (
                    <>
                      {session?.user ? (
                        <button
                          onClick={() => signOut()}
                          className="w-full bg-white border-2 border-teal-800 text-teal-800 hover:bg-teal-800 hover:text-white rounded-full px-6 py-2 text-sm font-medium"
                        >
                          {t("auth.logout")}
                        </button>
                      ) : (
                        <Link
                          href="/auth/login"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          <button className="w-full bg-white border-2 border-teal-800 text-teal-800 hover:bg-teal-800 hover:text-white rounded-full px-6 py-2 text-sm font-medium">
                            {t("auth.connection")}
                          </button>
                        </Link>
                      )}
                    </>
                  )}
                </li>
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
