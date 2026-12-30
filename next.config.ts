import type { NextConfig } from "next";

// No page needs any of this, so a page that is broken into cannot use it either. Scripts are not
// limited: that takes a new code per visit, and these pages are built once for everyone. HTTPS only
// (Strict-Transport-Security) is for the host to set.
const SECURITY_HEADERS = {
  "Content-Security-Policy":
    "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: () => [
    {
      source: "/:path*",
      headers: Object.entries(SECURITY_HEADERS).map(([key, value]) => ({ key, value })),
    },
  ],
  experimental: {
    agentFeedback: true,
  },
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
