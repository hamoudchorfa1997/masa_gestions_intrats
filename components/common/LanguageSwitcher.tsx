import { useRouter } from "next/router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FaGlobe } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";

interface LanguageSwitcherProps {
  showShortLocal?: boolean;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  showShortLocal = false,
}) => {
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const router = useRouter();
  const { locale, pathname, query, asPath } = router;
  const { t } = useTranslation();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLanguageChange = useCallback(
    async (locale: string) => {
      if (router.locale === locale) {
        setIsLanguageDropdownOpen(false);
        return;
      }

      try {
        await router.push(router.asPath, router.asPath, { locale });
      } catch (error) {
        console.error("Error switching language:", error);
      } finally {
        setIsLanguageDropdownOpen(false);
      }
    },
    [router]
  );
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsLanguageDropdownOpen(false);
      }
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsLanguageDropdownOpen(false);
      }
    };

    if (isLanguageDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscapeKey);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, [isLanguageDropdownOpen]);

  console.log("Current locale:", locale);
  console.log("Router locales:", router.locales);

  const availableLocales = [
    { code: "fr", label: t("language.french") },
    { code: "ar", label: t("language.arabic") },
  ];
  const otherLocale = availableLocales.find((loc) => loc.code !== locale);
  console.log("Other locale:", otherLocale);

  return (
    <div
      className="flex items-center gap-1 hover:cursor-pointer  px-2 py-1 text-white hover:bg-white/10 rounded-md relative text-inherit"
      ref={dropdownRef}
      onClick={() => setIsLanguageDropdownOpen(!isLanguageDropdownOpen)}
    >
      <FaGlobe className="w-5 h-5 text-inherit hover:text-inherit" />
      {mounted && otherLocale && (
        <button
          className="text-sm font-medium text-gray-900 transition-colors text-inherit hover:text-inherit"
          ref={buttonRef}
        >
          {showShortLocal && locale && locale.toUpperCase()}
          {!showShortLocal && otherLocale.label}
        </button>
      )}
      <AnimatePresence>
        {isLanguageDropdownOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            // className="absolute left-0 top-4 mt-2 w-40 bg-white rounded-lg border border-gray-200 shadow-lg overflow-hidden z-50"
            className="fixed top-14 right-6 w-40 bg-white rounded-lg border border-gray-200 shadow-lg overflow-hidden z-[9999]"
            role="listbox"
          >
            {availableLocales.map((locale) => (
              <button
                key={locale.code}
                onClick={() => handleLanguageChange(locale.code)}
                className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                  router.locale === locale.code
                    ? "bg-green-50 text-primary font-medium"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
                role="option"
                aria-selected={router.locale === locale.code}
              >
                {locale.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LanguageSwitcher;
