const nextI18nConfig = require("./next-i18next.config");

/** @type {import('next').NextConfig} */
const nextConfig = {
  i18n: nextI18nConfig.i18n,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "/api/:path*",
      },
    ];
  },
};

module.exports = nextConfig;
