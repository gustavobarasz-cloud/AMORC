import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@libsql/client", "libsql"],
  outputFileTracingIncludes: {
    "/**": ["./data/sanctum.db"],
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
