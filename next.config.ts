import path from "path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  i18n: {
    defaultLocale: "fr",
    locales: ["fr", "ar"],
    localeDetection: false,
  },
  typescript: {
    tsconfigPath: "./tsconfig.json",
  },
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
