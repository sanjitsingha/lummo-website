import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blogs";
import { SITE_URL } from "@/lib/site";

/** The landing page, the blog and each post, the changelog and the privacy policy. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/blogs`, changeFrequency: "weekly", priority: 0.6 },
    // posts hidden from search engines in the editor, or credited to another site, are left out
    ...posts.filter(({ seo }) => !seo.noindex && !seo.canonical).map(({ slug, date, updated }) => ({
      url: `${SITE_URL}/blogs/${slug}`,
      lastModified: updated ?? date,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    { url: `${SITE_URL}/changelog`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${SITE_URL}/privacy-policy`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
