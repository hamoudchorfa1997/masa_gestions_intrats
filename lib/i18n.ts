import { serverSideTranslations as originalServerSideTranslations } from "next-i18next/serverSideTranslations";

export async function getTranslations(
  locale: string,
  namespaces: string[] = ["common"],
) {
  try {
    return await originalServerSideTranslations(locale, namespaces);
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
