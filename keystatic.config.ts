import { collection, config, fields } from "@keystatic/core";
import { block } from "@keystatic/core/content-components";
import { keywordsField } from "./components/keystatic/keywords-field";

/**
 * The blog editor at /keystatic.
 *
 * On the live site it saves through GitHub: each save is a commit to the website repo, which Vercel deploys.
 * In `npm run dev` it saves straight to the files in content/blogs. Set NEXT_PUBLIC_KEYSTATIC_STORAGE=github
 * to use GitHub locally too, which the one-time GitHub App setup needs.
 */
const useGitHub = process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === "github";

/** Covers and pictures in posts go to public/images/blogs/<post>/ and are served from /images/blogs/<post>/. */
const IMAGES = { directory: "public/images/blogs", publicPath: "/images/blogs/" };

export default config({
  storage: useGitHub ? { kind: "github", repo: "sanjitsingha/lummo-website" } : { kind: "local" },
  ui: { brand: { name: "lummo blog" } },
  collections: {
    blogs: collection({
      label: "Blog posts",
      path: "content/blogs/*",
      slugField: "title",
      format: { contentField: "content" },
      entryLayout: "content",
      columns: ["title", "date"],
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
          slug: { label: "Link" },
        }),
        description: fields.text({
          label: "Summary",
          multiline: true,
          validation: { isRequired: true, length: { max: 200 } },
        }),
        date: fields.date({
          label: "Published on",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),
        // drafts are hidden on the live site but show in npm run dev
        draft: fields.checkbox({ label: "Draft", defaultValue: false }),
        cover: fields.image({ label: "Cover image", description: "1200 × 630", ...IMAGES }),
        coverAlt: fields.text({ label: "Cover alt text" }),
        // there is no "updated on" field: lib/blogs.ts takes it from the post's last commit, see next.config.ts
        // Anything left empty falls back (app/blogs/[slug]/page.tsx): meta title to "<title> - lummo", meta
        // description to the summary, OG title to the meta title then the title, OG description to the meta
        // description then the summary, OG image to the cover, canonical to the post's own address. Noindex also
        // leaves the post out of the sitemap.
        seo: fields.object(
          {
            title: fields.text({ label: "Meta title", description: "~60 characters", validation: { length: { max: 70 } } }),
            description: fields.text({
              label: "Meta description",
              description: "~155 characters",
              multiline: true,
              validation: { length: { max: 160 } },
            }),
            keywords: keywordsField({ label: "Meta keywords", description: "Enter or comma after each" }),
            ogTitle: fields.text({ label: "OG title", validation: { length: { max: 90 } } }),
            ogDescription: fields.text({ label: "OG description", multiline: true, validation: { length: { max: 200 } } }),
            // the upload shows only when the box is unticked; left empty, the cover is still used
            ogImage: fields.conditional(fields.checkbox({ label: "Use cover image as OG image", defaultValue: true }), {
              true: fields.empty(),
              false: fields.image({ label: "OG image", description: "1200 × 630", ...IMAGES }),
            }),
            canonical: fields.url({ label: "Canonical URL" }),
            noindex: fields.checkbox({ label: "Noindex", defaultValue: false }),
          },
          { label: "SEO" },
        ),
        content: fields.markdoc({
          label: "Post",
          options: { image: IMAGES },
          components: {
            // saved in the post as {% youtube url="…" /%}; lib/blogs.ts turns it into the player
            youtube: block({
              label: "YouTube video",
              description: "Plays a YouTube video inside the post.",
              schema: {
                url: fields.url({
                  label: "YouTube link",
                  description: "The video's address, such as https://www.youtube.com/watch?v=… or https://youtu.be/…",
                  validation: { isRequired: true },
                }),
              },
            }),
          },
        }),
      },
    }),
  },
});
