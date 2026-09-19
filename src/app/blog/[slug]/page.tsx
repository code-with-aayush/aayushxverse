import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, Layers, PenLine } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Markdown } from "@/components/Markdown";
import { ContentCardGrid, type ContentCard } from "@/components/ContentCardGrid";
import { getHeaderUser } from "@/lib/header-user";
import { serializeJsonLd } from "@/lib/jsonld";
import {
  POST_CATEGORIES,
  SITE_URL,
  categoryLabel,
  formatDate,
  getPostBySlug,
  isoDate,
  publishedPostRefs,
  readingTime,
  relatedPosts,
} from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug).catch(() => undefined);
  if (!post) return { title: "Article not found", robots: { index: false, follow: false } };

  // seoTitle/seoDescription are optional admin overrides; the visible title and
  // excerpt are the defaults so metadata can never drift from the page silently.
  const title = post.seoTitle ?? post.title;
  const description = post.seoDescription ?? post.excerpt;
  const url = `${SITE_URL}/blog/${post.slug}`;

  return {
    title,
    description,
    keywords: post.tags,
    authors: [{ name: "Aayush", url: `${SITE_URL}/about` }],
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "Aayushxverse",
      locale: "en_IN",
      type: "article",
      publishedTime: (post.publishedAt ?? post.createdAt).toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      ...(post.coverImageUrl ? { images: [{ url: post.coverImageUrl }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(post.coverImageUrl ? { images: [post.coverImageUrl] } : {}),
    },
  };
}

export default async function PostDetailPage({ params }: Props) {
  const { slug } = await params;

  // Resolve the row before decoding the session, so a missing slug short-circuits
  // to notFound() without doing session work it will never use.
  const post = await getPostBySlug(slug);

  if (!post) notFound();

  const user = await getHeaderUser();

  const label = categoryLabel(post.category, POST_CATEGORIES);
  const publishedAt = post.publishedAt ?? post.createdAt;
  const related = await relatedPosts(post);

  const relatedCards: ContentCard[] = related.map((item) => ({
    id: item.id,
    href: `/blog/${item.slug}`,
    title: item.title,
    description: item.excerpt,
    category: item.category,
    categoryLabel: categoryLabel(item.category, POST_CATEGORIES),
    hint: `${readingTime(item.contentMarkdown)} read`,
    displayDate: formatDate(item.publishedAt),
    isoDate: isoDate(item.publishedAt),
    coverImageUrl: item.coverImageUrl,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    articleSection: label,
    keywords: post.tags.join(", "),
    datePublished: publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    inLanguage: "en-IN",
    ...(post.coverImageUrl ? { image: [post.coverImageUrl] } : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/blog/${post.slug}` },
    author: { "@type": "Person", name: "Aayush", url: `${SITE_URL}/about` },
    publisher: { "@type": "Organization", name: "Aayushxverse", url: SITE_URL },
  };

  return (
    <>
      <Header user={user} />
      <main id="main-content">
        <article className="ax-article">
          <div className="container">
            <header className="ax-article__head">
              <Breadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Blog", href: "/blog" },
                  { label: post.title },
                ]}
              />
              <h1>{post.title}</h1>
              <div className="ax-article__meta">
                <span>
                  <Layers size={14} aria-hidden="true" /> {label}
                </span>
                <span>
                  <CalendarDays size={14} aria-hidden="true" />{" "}
                  <time dateTime={isoDate(publishedAt)}>{formatDate(publishedAt)}</time>
                </span>
                <span>
                  <Clock size={14} aria-hidden="true" /> {readingTime(post.contentMarkdown)} read
                </span>
                <span>
                  <PenLine size={14} aria-hidden="true" /> Aayush
                </span>
              </div>
              <p className="ax-article__lead">{post.excerpt}</p>
            </header>

            {post.coverImageUrl && (
              // A plain img rather than next/image: cover URLs are admin-entered
              // and may point at any host, which next/image rejects unless that
              // host is pre-registered in next.config.ts.
              // eslint-disable-next-line @next/next/no-img-element
              <img className="ax-article__cover" src={post.coverImageUrl} alt="" decoding="async" />
            )}

            <div className="ax-article__body">
              <Markdown content={post.contentMarkdown} />
            </div>

            {post.tags.length > 0 && (
              <div className="ax-article__tags">
                <h2 className="sr-only">Topics</h2>
                <span className="ax-tag-row">
                  {post.tags.map((tag) => (
                    <span className="ax-tag" key={tag}>
                      {tag}
                    </span>
                  ))}
                </span>
              </div>
            )}
          </div>
        </article>

        {relatedCards.length > 0 && (
          <section className="ax-related" aria-labelledby="related-posts">
            <div className="container">
              <h2 id="related-posts">Read next</h2>
              <ContentCardGrid cards={relatedCards} />
            </div>
          </section>
        )}
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
    </>
  );
}
