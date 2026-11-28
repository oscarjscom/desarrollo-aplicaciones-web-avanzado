import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // La plantilla de Next 16.4 activa cacheComponents; la guía usa fetch con cache: 'no-store',
  // así que se deja el comportamiento clásico del App Router.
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
