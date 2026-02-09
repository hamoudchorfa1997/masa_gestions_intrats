const path = require("path");

module.exports = {
  i18n: {
    defaultLocale: "fr",
    locales: ["fr", "ar"],
    localeDetection: false,
  },
  ns: ["common"],
  defaultNS: "common",
  localePath: path.resolve(process.cwd(), "./public/locales"),
  reloadOnPrerender: process.env.NODE_ENV === "development",
};
