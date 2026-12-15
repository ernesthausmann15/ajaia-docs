import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Server-only libraries that read files or use Node APIs. Keep them out of the bundle.
  serverExternalPackages: ["mammoth", "happy-dom", "sanitize-html", "@prisma/client", "bcryptjs"],
};

export default nextConfig;
