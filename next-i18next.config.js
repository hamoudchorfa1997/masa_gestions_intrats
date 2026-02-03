module.exports = {
  i18n: {
    defaultLocale: "fr",
    locales: ["fr", "ar"],
    localeDetection: false,
  },
  ns: ["common"],
  defaultNS: "common",
  reloadOnPrerender: process.env.NODE_ENV === "development",
};
