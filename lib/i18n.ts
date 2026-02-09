import { serverSideTranslations as originalServerSideTranslations } from "next-i18next/serverSideTranslations";
import path from "path";
import fs from "fs";

const i18nConfig = {
  i18n: {
    defaultLocale: "fr",
    locales: ["fr", "ar"],
    localeDetection: false,
  },
  ns: ["common"],
  defaultNS: "common",
  localePath: path.resolve(process.cwd(), "public/locales"),
};

export async function getTranslations(
  locale: string,
  namespaces: string[] = ["common"],
) {
  try {
    // Fallback configuration in case the main one fails
    const configToUse = {
      ...i18nConfig,
      localePath: path.resolve(process.cwd(), "public/locales"),
    };

    return await originalServerSideTranslations(
      locale,
      namespaces,
      configToUse,
    );
  } catch (error) {
    console.warn("Warning: Could not load translations, using fallback", error);
    // Return empty translations to prevent build failure
    return {
      _nextI18Next: {
        initialI18nStore: {
          [locale]: {
            common: {},
          },
        },
        initialLocale: locale,
      },
    };
  }
}
