module.exports = {
  i18n: {
    defaultLocale: "fr",
    locales: ["fr", "ar"],
    localeDetection: false,
  },
  reloadOnPrerender: process.env.NODE_ENV === "development",
};
