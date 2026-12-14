import type { Metadata } from "next";
import Image from "next/image";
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

/** Every post, newest first, as white text on black under the hero's blinds. */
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
          <div className="mt-12 space-y-14">
            {posts.map(({ slug, title, description, date, cover, draft }) => (
              <article key={slug}>
                <Link href={`/blogs/${slug}`} className="group block">
                  {cover && (
                    <div className="relative mb-5 aspect-[1200/630] overflow-hidden rounded-2xl border border-line bg-surface">
                      <Image
                        src={cover}
                        alt=""
                        fill
                        sizes="(min-width: 52rem) 48rem, 100vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-3 text-sm text-ink-2">
                    <time dateTime={date}>{formatPostDate(date)}</time>
                    {draft && <DraftBadge />}
                  </div>
                  <h2 className="mt-1 text-xl font-bold transition-colors duration-150 group-hover:text-ink-2 sm:text-2xl">
                    {title}
                  </h2>
                  <p className="mt-2 text-ink-2">{description}</p>
                </Link>
              </article>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
