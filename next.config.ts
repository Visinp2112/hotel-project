import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  serverExternalPackages: ["pg", "@prisma/adapter-pg"],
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
  async rewrites() {
    const backendApiUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");

    if (!backendApiUrl) {
      if (process.env.VERCEL) {
        throw new Error("BACKEND_API_URL must be configured on Vercel.");
      }
      return [];
    }

    return {
      beforeFiles: [
        {
          source: "/api/:path*",
          destination: `${backendApiUrl}/api/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
