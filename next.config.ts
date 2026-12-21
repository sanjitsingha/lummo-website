import { execFileSync } from "node:child_process";
import type { NextConfig } from "next";

/**
 * When each blog post last changed: the date of the last commit to its file in content/blogs, by post slug.
 * Every save in the editor is a commit, so this is the post's "updated on" date. It is read here, while building,
 * because the server has no git history when it renders a page later. Empty when the history is shallow, where
 * the dates would be wrong: Vercel fetches only the latest commits unless VERCEL_DEEP_CLONE=true is set.
 */
function blogPostCommitDates(): Record<string, string> {
  try {
    const git = (...args: string[]) =>
      execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    if (git("rev-parse", "--is-shallow-repository") !== "false") return {};

    // newest first: "@<date>" for each commit, then the post files it changed
    const dates: Record<string, string> = {};
    let date = "";
    for (const line of git("log", "--format=@%cs", "--name-only", "--", "content/blogs").split("\n")) {
      if (line.startsWith("@")) date = line.slice(1);
      const slug = line.match(/^content\/blogs\/([^/]+)\.mdoc$/)?.[1];
      if (slug && !dates[slug]) dates[slug] = date;
    }
    return dates;
  } catch {
    return {};
  }
}

const mintlifyDocsUrl = process.env.MINTLIFY_DOCS_URL?.trim().replace(/\/+$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  /** Put into the server code at build time; lib/blogs.ts reads it. */
  env: { BLOG_POST_COMMIT_DATES: JSON.stringify(blogPostCommitDates()) },
  /** The blog editor's GitHub sign-in moves `npm run dev` from localhost to 127.0.0.1, which the dev server blocks unless listed. */
  allowedDevOrigins: ["127.0.0.1"],
  /** The blog reads its posts from content/blogs at run time too, when a cached page is rebuilt, so ship them with the server. */
  outputFileTracingIncludes: {
    "/blogs": ["./content/blogs/**/*"],
    "/blogs/*": ["./content/blogs/**/*"],
    "/sitemap.xml": ["./content/blogs/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  /** Proxy `/docs` and Mintlify assets to the Mintlify deployment once `MINTLIFY_DOCS_URL` is configured. */
  async rewrites() {
    if (!mintlifyDocsUrl) return [];

    return [
      {
        source: "/_mintlify/:path*",
        destination: `${mintlifyDocsUrl}/_mintlify/:path*`,
      },
      {
        source: "/api/request",
        destination: `${mintlifyDocsUrl}/_mintlify/api/request`,
      },
      {
        source: "/docs",
        destination: `${mintlifyDocsUrl}/docs`,
      },
      {
        source: "/docs/:match*",
        destination: `${mintlifyDocsUrl}/docs/:match*`,
      },
      {
        source: "/mintlify-assets/:path+",
        destination: `${mintlifyDocsUrl}/mintlify-assets/:path+`,
      },
    ];
  },
};

export default nextConfig;
