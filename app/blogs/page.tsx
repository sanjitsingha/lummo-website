import type { Metadata } from "next";
import Link from "next/link";
import BlindsBackground from "@/components/BlindsBackground";
import DraftBadge from "@/components/DraftBadge";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { formatPostDate, getPosts } from "@/lib/blogs";

const title = "Blog - lummo";
const description = "News, tips and guides for lummo, the free productivity app for Windows and Linux.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blogs" },
  openGraph: { title, description, url: "/blogs", siteName: "lummo", type: "website" },
};

/**
 * Every post under the hero's blinds, as cards a shade lighter than the page with the title, summary and date:
 * the newest across the full width, the rest in a two-column grid below it (one column on phones).
 */
export default async function BlogsPage() {
  const posts = await getPosts();

  return (
    <div className="relative isolate flex min-h-[100dvh] flex-col bg-black text-white">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[clamp(360px,60svh,600px)]">
        <BlindsBackground />
      </div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[52rem] flex-1 px-5 pt-32 pb-24 text-base leading-[1.7] sm:px-8">
        <h1 className="text-3xl font-bold">Blog</h1>
        <p className="mt-2">News, tips and guides for getting more done with lummo.</p>

        {posts.length === 0 ? (
          <p className="mt-12 text-ink-2">No posts yet. Check back soon.</p>
        ) : (
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {posts.map(({ slug, title, description, date, draft }, index) => {
              // the newest post spans the full width; the rest sit two to a row below it
              const latest = index === 0;
              return (
                <article key={slug} className={latest ? "sm:col-span-2" : undefined}>
                  <Link
                    href={`/blogs/${slug}`}
                    className={`flex h-full flex-col rounded border border-white/[0.14] bg-surface transition-colors duration-150 hover:border-white/25 hover:bg-[#161618] ${
                      latest ? "p-6 sm:p-9" : "p-6 sm:p-7"
                    }`}
                  >
                    <h2 className={`font-bold ${latest ? "text-2xl sm:text-3xl" : "text-xl"}`}>{title}</h2>
                    <p className={`mt-2 text-ink-2 ${latest ? "sm:text-lg" : ""}`}>{description}</p>
                    {/* pinned to the bottom right, so the dates line up across a row of cards */}
                    <div className="mt-auto flex items-center justify-end gap-3 pt-5 text-sm text-ink-2">
                      {draft && <DraftBadge />}
                      <time dateTime={date}>{formatPostDate(date)}</time>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
