import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import DraftBadge from "@/components/DraftBadge";
import ShareButtons from "@/components/ShareButtons";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { formatPostDate, getPost, getPosts, NO_POSTS_SLUG, postKeywords } from "@/lib/blogs";
import { SITE_URL } from "@/lib/site";

/** Every post is built ahead of time; a save in the editor is a new deploy, which builds it. */
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length > 0 ? posts.map(({ slug }) => ({ slug })) : [{ slug: NO_POSTS_SLUG }];
}

export async function generateMetadata({ params }: PageProps<"/blogs/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};

  // the editor's SEO fields win; anything left empty there falls back to the post's own title, summary and cover
  const url = `/blogs/${post.slug}`;
  const description = post.seo.description || post.description;
  // the link preview: its own OG fields, else the meta title and description, else the post's
  const ogTitle = post.seo.ogTitle || post.seo.title || post.title;
  const ogDescription = post.seo.ogDescription || description;
  const image = post.seo.ogImage; // the cover, unless another OG image was chosen in the editor
  const images = image ? [image] : undefined;
  const keywords = postKeywords(post);
  return {
    title: post.seo.title || `${post.title} - lummo`,
    description,
    // without its own, a post keeps the site-wide keywords from app/layout.tsx
    ...(keywords.length > 0 && { keywords }),
    alternates: { canonical: post.seo.canonical ?? url },
    ...(post.seo.noindex && { robots: { index: false, follow: true } }),
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url,
      siteName: "lummo",
      type: "article",
      publishedTime: post.date,
      ...(post.updated && { modifiedTime: post.updated }),
      images,
    },
    twitter: { card: image ? "summary_large_image" : "summary", title: ogTitle, description: ogDescription, images },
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
    dateModified: post.updated ?? post.date,
    ...(postKeywords(post).length > 0 && { keywords: postKeywords(post).join(", ") }),
    url: `${SITE_URL}/blogs/${post.slug}`,
    ...((post.cover ?? post.seo.ogImage) && { image: `${SITE_URL}${post.cover ?? post.seo.ogImage}` }),
    author: { "@type": "Organization", name: "lummo", url: SITE_URL },
    publisher: { "@type": "Organization", name: "lummo", url: SITE_URL, logo: `${SITE_URL}/lummo/logo.png` },
  };

  return (
    <div className="relative isolate flex min-h-[100dvh] flex-col bg-black text-white">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[44rem] flex-1 px-5 pt-32 pb-24 sm:px-8">
        <script
          type="application/ld+json"
          // `<` escaped so text in a post can never close the script tag
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
        <article>
          <header>
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">{post.title}</h1>
            <p className="mt-4 text-lg leading-[1.6] text-ink-2">{post.description}</p>
            <div className="flex items-center justify-between gap-4 py-6 text-sm text-ink-2">
              <div className="flex items-center gap-3">
                <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                <span aria-hidden="true">·</span>
                <span>{post.minutes} min read</span>
                {post.draft && <DraftBadge />}
              </div>
              <ShareButtons url={`${SITE_URL}/blogs/${post.slug}`} title={post.title} />
            </div>
          </header>
          {post.cover && (
            <div className="relative mt-10 aspect-[1200/630] overflow-hidden rounded-2xl border border-line bg-surface">
              <Image src={post.cover} alt={post.coverAlt} fill preload sizes="(min-width: 44rem) 40rem, 100vw" className="object-cover" />
            </div>
          )}
          <div className="blog-prose mt-10">{post.body}</div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
