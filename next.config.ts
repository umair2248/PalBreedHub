import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: build plain HTML into out/ for Hostinger shared hosting
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  experimental: {
    // By default Next starts one worker per CPU core (15 here) to render the ~3,300 pages,
    // which runs a 8 GB RAM machine out of memory ("FATAL ERROR ... process out of memory").
    cpus: 4,
  },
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
