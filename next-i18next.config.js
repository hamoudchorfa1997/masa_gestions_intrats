const path = require("path");

// Use __dirname to ensure the path works on Vercel
// __dirname is the directory of this config file
const localesPath = path.join(__dirname, "public/locales");

module.exports = {
  i18n: {
    defaultLocale: "fr",
    locales: ["fr", "ar"],
    localeDetection: false,
  },
  ns: ["common"],
  defaultNS: "common",
  localePath: localesPath,
  reloadOnPrerender: process.env.NODE_ENV === "development",
};
