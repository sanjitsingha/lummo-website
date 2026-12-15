import { collection, config, fields } from "@keystatic/core";
import { block } from "@keystatic/core/content-components";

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
          slug: { label: "Link", description: "The end of the post's address: lummo.space/blogs/<link>" },
        }),
        description: fields.text({
          label: "Summary",
          description: "One or two sentences. Shown in the post list, in search results and when the link is shared.",
          multiline: true,
          validation: { isRequired: true, length: { max: 200 } },
        }),
        date: fields.date({
          label: "Published on",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),
        draft: fields.checkbox({
          label: "Draft",
          description: "Drafts are saved but not shown on the site. They do show in npm run dev, so you can check them.",
          defaultValue: false,
        }),
        cover: fields.image({
          label: "Cover image",
          description: "Optional. Shown at the top of the post and used when the link is shared. Best at 1200 × 630.",
          ...IMAGES,
        }),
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
