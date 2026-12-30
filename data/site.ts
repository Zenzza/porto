/**
 * Where the site is online, for link previews and search engines. Set SITE_URL when building, for
 * example https://example.org. Vercel fills in its own address when it is not set.
 */
export const SITE_URL =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
