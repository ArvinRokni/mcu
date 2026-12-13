import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev server only trusts localhost and its own hostname by default, so the
  // LAN address used for testing on other devices must be listed here.
  // Hostnames only: no scheme, no port, and no CIDR ranges.
  allowedDevOrigins: ["10.20.168.34"],
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
