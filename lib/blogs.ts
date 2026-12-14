import fs from "node:fs";
import path from "node:path";
import * as React from "react";
import Markdoc from "@markdoc/markdoc";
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

/** The post page already wraps the body in an <article>, so Markdoc's own one is left out. */
const MARKDOC_CONFIG = { nodes: { document: { ...Markdoc.nodes.document, render: undefined } } };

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
