import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // the blog editor and its API are not pages to index
    rules: { userAgent: "*", allow: "/", disallow: ["/keystatic", "/api/keystatic"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
