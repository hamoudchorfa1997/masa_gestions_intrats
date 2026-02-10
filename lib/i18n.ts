import { serverSideTranslations } from "next-i18next/serverSideTranslations";

// This is a simple wrapper that can be used if needed
// but most pages should call serverSideTranslations directly
export async function getTranslations(
  locale: string,
  namespaces: string[] = ["common"],
) {
  return serverSideTranslations(locale, namespaces);
}
