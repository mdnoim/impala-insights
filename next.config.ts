import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Photos of live listings come from Impala's own site. Nothing else is allowed.
    remotePatterns: [{ protocol: "https", hostname: "impalarealestate.com", pathname: "/r2/**" }],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
