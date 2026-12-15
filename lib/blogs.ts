import fs from "node:fs";
import path from "node:path";
import * as React from "react";
import Markdoc, { type Config as MarkdocConfig } from "@markdoc/markdoc";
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
  draft: boolean;
};

const reader = () => createReader(process.cwd(), keystaticConfig);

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
      draft: entry.draft,
    }))
    .filter((post) => SHOW_DRAFTS || !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- only there to be part of the cache key
async function readPost(slug: string, _version: string): Promise<(BlogPost & { body: React.ReactNode }) | null> {
  "use cache";
  cacheLife("max");
  const entry = await reader().collections.blogs.read(slug, { resolveLinkedFiles: true });
  if (!entry || (entry.draft && !SHOW_DRAFTS)) return null;
  const { content, ...fields } = entry;
  const body = Markdoc.renderers.react(Markdoc.transform(content.node, MARKDOC_CONFIG), React);
  return { ...fields, slug, body };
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

export const formatPostDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(date),
  );
