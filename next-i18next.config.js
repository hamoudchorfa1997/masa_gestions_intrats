const path = require("path");
const fs = require("fs");

// Get the locales path, handling various environments
const getLocalesPath = () => {
  const cwd = process.cwd();
  return path.join(cwd, "public/locales");
};

module.exports = {
  i18n: {
    defaultLocale: "fr",
    locales: ["fr", "ar"],
    localeDetection: false,
  },
  ns: ["common"],
  defaultNS: "common",
  localePath: getLocalesPath(),
  reloadOnPrerender: process.env.NODE_ENV === "development",
};
