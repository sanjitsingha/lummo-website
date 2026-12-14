import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlindsBackground from "@/components/BlindsBackground";
import DraftBadge from "@/components/DraftBadge";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { formatPostDate, getPost, getPosts, NO_POSTS_SLUG } from "@/lib/blogs";
import { SITE_URL } from "@/lib/site";

/** Every post is built ahead of time; a save in the editor is a new deploy, which builds it. */
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length > 0 ? posts.map(({ slug }) => ({ slug })) : [{ slug: NO_POSTS_SLUG }];
}

export async function generateMetadata({ params }: PageProps<"/blogs/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};

  const url = `/blogs/${post.slug}`;
  const images = post.cover ? [post.cover] : undefined;
  return {
    title: `${post.title} - lummo`,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      siteName: "lummo",
      type: "article",
      publishedTime: post.date,
      images,
    },
    twitter: { card: post.cover ? "summary_large_image" : "summary", title: post.title, description: post.description, images },
  };
}

/** One post: its date, title and summary, the cover if it has one, then what was written in the editor. */
export default async function BlogPostPage({ params }: PageProps<"/blogs/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    url: `${SITE_URL}/blogs/${post.slug}`,
    ...(post.cover && { image: `${SITE_URL}${post.cover}` }),
    author: { "@type": "Organization", name: "lummo", url: SITE_URL },
    publisher: { "@type": "Organization", name: "lummo", url: SITE_URL, logo: `${SITE_URL}/lummo/logo.png` },
  };

  return (
    <div className="relative isolate flex min-h-[100dvh] flex-col bg-black text-white">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[clamp(360px,60svh,600px)]">
        <BlindsBackground />
      </div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[44rem] flex-1 px-5 pt-32 pb-24 sm:px-8">
        <script
          type="application/ld+json"
          // `<` escaped so text in a post can never close the script tag
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
        <Link href="/blogs" className="text-sm text-ink-2 transition-colors duration-150 hover:text-ink">
          ← All posts
        </Link>
        <article className="mt-8">
          <header>
            <div className="flex items-center gap-3 text-sm text-ink-2">
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              {post.draft && <DraftBadge />}
            </div>
            <h1 className="mt-2 text-3xl leading-tight font-bold sm:text-4xl">{post.title}</h1>
            <p className="mt-4 text-lg leading-[1.6] text-ink-2">{post.description}</p>
          </header>
          {post.cover && (
            <div className="relative mt-10 aspect-[1200/630] overflow-hidden rounded-2xl border border-line bg-surface">
              <Image src={post.cover} alt="" fill preload sizes="(min-width: 44rem) 40rem, 100vw" className="object-cover" />
            </div>
          )}
          <div className="blog-prose mt-10">{post.body}</div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
