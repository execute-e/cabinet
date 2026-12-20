import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // * the invoice is read from disk in the route handler, ship it with the function
  outputFileTracingIncludes: {
    "/api/orders/[id]/invoice": ["./mocks/invoice-demo.pdf"],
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
