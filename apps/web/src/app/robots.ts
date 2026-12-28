import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/site";

/**
 * The private pages are not listed here: a search engine that cannot open a page never reads that it must not show it.
 * They say so themselves: see next.config.ts.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
