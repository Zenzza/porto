import type { MetadataRoute } from "next";
import { PROJECTS } from "@/data/portfolio";
import { SITE_URL } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about", "/work", ...PROJECTS.map(({ slug }) => `/work/${slug}`), "/contact"].map(
    (path) => ({ url: new URL(path, SITE_URL).href }),
  );
}
