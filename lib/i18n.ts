import { serverSideTranslations as originalServerSideTranslations } from "next-i18next/serverSideTranslations";

export async function getTranslations(
  locale: string,
  namespaces: string[] = ["common"],
) {
  try {
    // Try to load translations using next-i18next
    const translations = await originalServerSideTranslations(
      locale,
      namespaces,
    );
    if (translations && translations._nextI18Next) {
      return translations;
    }
    // If translations loaded but empty, still return them
    return translations || createFallbackTranslations(locale, namespaces);
  } catch (error) {
    console.warn(`Warning: Could not load translations for ${locale}:`, error);
    // Return fallback translations to prevent build failure
    return createFallbackTranslations(locale, namespaces);
  }
}

// Create minimal fallback translations
function createFallbackTranslations(locale: string, namespaces: string[]) {
  const store: Record<string, Record<string, Record<string, string>>> = {};

  namespaces.forEach((ns) => {
    if (!store[locale]) {
      store[locale] = {};
    }
    store[locale][ns] = {};
  });

  return {
    _nextI18Next: {
      initialI18nStore: store,
      initialLocale: locale,
      ns: namespaces,
      defaultLocale: "fr",
    },
  };
}
