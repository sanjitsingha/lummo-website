import fs from "node:fs";
import path from "node:path";
import * as React from "react";
import Markdoc, { type Config as MarkdocConfig, type Node as MarkdocNode } from "@markdoc/markdoc";
import { createReader } from "@keystatic/core/reader";
import { cacheLife } from "next/cache";
import keystaticConfig from "@/keystatic.config";

/** Where the editor saves posts, one .mdoc file each. next.config.ts ships this folder with the server, too. */
const POSTS_DIR = path.join(process.cwd(), "content", "blogs");

/** `npm run dev` shows drafts too, so they can be checked before they go live. */
const SHOW_DRAFTS = process.env.NODE_ENV === "development";

/** generateStaticParams needs at least one post under Cache Components; with none yet, this one renders the 404 page. */
export const NO_POSTS_SLUG = "__no-posts__";

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
  cover: string | null;
  /** What the cover shows; empty when not written */
  coverAlt: string;
  /** YYYY-MM-DD of the post's last commit, when that is after its publish date; set automatically, see lastUpdated() */
  updated: string | null;
  draft: boolean;
  /** Overrides for search engines and link previews; empty text and null mean "use the post's own". */
  seo: {
    title: string;
    description: string;
    /** The chips typed in the editor */
    keywords: string[];
    ogTitle: string;
    ogDescription: string;
    /** The picture for link previews: the cover, or the OG image uploaded instead of it; see seoOf() */
    ogImage: string | null;
    canonical: string | null;
    noindex: boolean;
  };
};

const reader = () => createReader(process.cwd(), keystaticConfig);

/** The date of each post's last commit, by slug, read from git by next.config.ts while building. */
const COMMIT_DATES: Record<string, string> = JSON.parse(process.env.BLOG_POST_COMMIT_DATES || "{}");

/** When the post was last changed: its last commit, if that came after the publish date. */
const lastUpdated = (slug: string, published: string): string | null =>
  COMMIT_DATES[slug] && COMMIT_DATES[slug] > published ? COMMIT_DATES[slug] : null;

type Entry = NonNullable<Awaited<ReturnType<ReturnType<typeof reader>["collections"]["blogs"]["read"]>>>;

/** The editor's SEO fields, with the OG image settled: the cover when "Use cover image" is ticked or no other was uploaded. */
const seoOf = (entry: Pick<Entry, "seo" | "cover">): BlogPost["seo"] => ({
  ...entry.seo,
  ogImage: (!entry.seo.ogImage.discriminant && entry.seo.ogImage.value) || entry.cover,
});

/** The id in a YouTube video link (youtube.com/watch?v=…, youtu.be/…, /embed/…, /shorts/…, /live/…), or null. */
function youTubeId(link: string): string | null {
  try {
    const url = new URL(link);
    const host = url.hostname.replace(/^(www|m|music)\./, "");
    const id =
      host === "youtu.be"
        ? url.pathname.split("/")[1]
        : host === "youtube.com" || host === "youtube-nocookie.com"
          ? (url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1])
          : undefined;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

const MARKDOC_CONFIG: MarkdocConfig = {
  // the post page already wraps the body in an <article>, so Markdoc's own one is left out
  nodes: { document: { ...Markdoc.nodes.document, render: undefined } },
  tags: {
    /** The editor's YouTube video block: a 16:9 player from YouTube's reduced-cookie domain, or the plain link when it is not a video link. */
    youtube: {
      selfClosing: true,
      attributes: { url: { type: String, required: true } },
      transform(node) {
        const link = String(node.attributes.url ?? "");
        const id = youTubeId(link);
        if (!id) return new Markdoc.Tag("p", {}, [new Markdoc.Tag("a", { href: link }, [link])]);
        return new Markdoc.Tag("div", { className: "blog-video" }, [
          new Markdoc.Tag(
            "iframe",
            {
              src: `https://www.youtube-nocookie.com/embed/${id}`,
              title: "YouTube video",
              loading: "lazy",
              allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
              allowFullScreen: true,
              referrerPolicy: "strict-origin-when-cross-origin",
            },
            [],
          ),
        ]);
      },
    },
  },
};

/**
 * In development, a fingerprint of the post files. Posts are cached, and the cache does not notice a file saved
 * from the editor, so this goes into the cache key and a save shows on the next reload. Empty in production,
 * where every save is a new deploy.
 */
function devContentVersion(): string {
  if (process.env.NODE_ENV !== "development") return "";
  try {
    return fs
      .readdirSync(POSTS_DIR)
      .map((name) => `${name}@${fs.statSync(path.join(POSTS_DIR, name)).mtimeMs}`)
      .join("|");
  } catch {
    return "";
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- only there to be part of the cache key
async function readPosts(_version: string): Promise<BlogPost[]> {
  "use cache";
  cacheLife("max");
  const entries = await reader().collections.blogs.all();
  return entries
    .map(({ slug, entry }) => ({
      slug,
      title: entry.title,
      description: entry.description,
      date: entry.date,
      cover: entry.cover,
      coverAlt: entry.coverAlt,
      updated: lastUpdated(slug, entry.date),
      draft: entry.draft,
      seo: seoOf(entry),
    }))
    .filter((post) => SHOW_DRAFTS || !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- only there to be part of the cache key
async function readPost(slug: string, _version: string): Promise<(BlogPost & { body: React.ReactNode; minutes: number }) | null> {
  "use cache";
  cacheLife("max");
  const entry = await reader().collections.blogs.read(slug, { resolveLinkedFiles: true });
  if (!entry || (entry.draft && !SHOW_DRAFTS)) return null;
  const { content, ...fields } = entry;
  const body = Markdoc.renderers.react(Markdoc.transform(content.node, MARKDOC_CONFIG), React);
  return {
    ...fields,
    slug,
    updated: lastUpdated(slug, fields.date),
    seo: seoOf(entry),
    body,
    minutes: readingMinutes(content.node),
  };
}

/** Minutes to read a post at 230 words a minute, counting its text, tables and code; at least 1. */
function readingMinutes(document: MarkdocNode): number {
  let words = 0;
  for (const node of document.walk()) {
    if (node.type === "text" || node.type === "code" || node.type === "fence") {
      words += String(node.attributes.content ?? "").split(/\s+/).filter(Boolean).length;
    }
  }
  return Math.max(1, Math.round(words / 230));
}

/** Every published post, newest first. */
export function getPosts(): Promise<BlogPost[]> {
  return readPosts(devContentVersion());
}

/** One published post with its body ready to render, or null when there is no such post. */
export async function getPost(slug: string) {
  // a slug is a file name in content/blogs, never a path
  if (slug === NO_POSTS_SLUG || /[/\\]/.test(slug) || slug.startsWith(".")) return null;
  return readPost(slug, devContentVersion());
}

/** The post's keywords from the editor's SEO section, without blanks or repeats. */
export const postKeywords = (post: Pick<BlogPost, "seo">): string[] => [
  ...new Set(post.seo.keywords.map((keyword) => keyword.trim()).filter(Boolean)),
];

export const formatPostDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(date),
  );
