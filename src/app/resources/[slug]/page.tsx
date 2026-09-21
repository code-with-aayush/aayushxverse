import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock, ExternalLink, Layers, RefreshCw } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Markdown } from "@/components/Markdown";
import { VideoEmbed } from "@/components/VideoEmbed";
import { ContentCardGrid, type ContentCard } from "@/components/ContentCardGrid";
import { getHeaderUser } from "@/lib/header-user";
import { serializeJsonLd } from "@/lib/jsonld";
import { isSafeHttpsUrl } from "@/lib/uploads";
import {
  RESOURCE_CATEGORIES,
  SITE_URL,
  categoryLabel,
  formatDate,
  getResourceBySlug,
  isoDate,
  publishedResourceRefs,
  relatedResources,
  youTubeEmbedUrl,
} from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getResourceBySlug(slug).catch(() => undefined);
  if (!resource) return { title: "Resource not found", robots: { index: false, follow: false } };

  const url = `${SITE_URL}/resources/${resource.slug}`;
  // Use the explicit cover image; fall back to the YouTube thumbnail so OG image
  // is never blank when the resource has a video attached.
  const ytId = resource.videoUrl ? youTubeEmbedUrl(resource.videoUrl)?.match(/embed\/([^?]+)/)?.[1] : null;
  const ogImage = resource.coverImageUrl
    ? resource.coverImageUrl
    : ytId
    ? `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`
    : undefined;

  return {
    title: resource.title,
    description: resource.description,
    keywords: resource.tags,
    alternates: { canonical: url },
    openGraph: {
      title: resource.title,
      description: resource.description,
      url,
      siteName: "Aayushxverse",
      locale: "en_IN",
      type: "article",
      publishedTime: resource.createdAt.toISOString(),
      modifiedTime: resource.updatedAt.toISOString(),
      ...(ogImage ? { images: [{ url: ogImage, width: 1280, height: 720, alt: resource.title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: resource.title,
      description: resource.description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function ResourceDetailPage({ params }: Props) {
  const { slug } = await params;

  // Resolve the row before decoding the session, so a missing slug short-circuits
  // to notFound() without doing session work it will never use.
  const resource = await getResourceBySlug(slug);

  // Unknown slug, or published later withdrawn - either way there is nothing to show.
  if (!resource) notFound();

  const user = await getHeaderUser();

  const label = categoryLabel(resource.category, RESOURCE_CATEGORIES);
  const embedUrl = youTubeEmbedUrl(resource.videoUrl);
  // Not embeddable but still worth linking - provided the stored URL is a plain
  // HTTPS address, so a javascript: or credentialed URL can never reach an href.
  const linkableVideoUrl =
    !embedUrl && resource.videoUrl && isSafeHttpsUrl(resource.videoUrl) ? resource.videoUrl : null;
  const related = await relatedResources(resource);

  const relatedCards: ContentCard[] = related.map((item) => {
    const ytId = item.videoUrl?.match(/(?:youtu\.be\/|v=)([^&?/]+)/)?.[1];
    const coverImageUrl = item.coverImageUrl ?? (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null);
    return {
      id: item.id,
      href: `/resources/${item.slug}`,
      title: item.title,
      description: item.description,
      category: item.category,
      categoryLabel: categoryLabel(item.category, RESOURCE_CATEGORIES),
      hint: `${item.readTime} read`,
      tags: item.tags,
      coverImageUrl,
    };
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: resource.title,
    description: resource.description,
    articleSection: label,
    keywords: resource.tags.join(", "),
    datePublished: resource.createdAt.toISOString(),
    dateModified: resource.updatedAt.toISOString(),
    inLanguage: "en-IN",
    ...(resource.coverImageUrl ? { image: [resource.coverImageUrl] } : embedUrl ? { image: [`https://img.youtube.com/vi/${embedUrl.match(/embed\/([^?]+)/)?.[1]}/maxresdefault.jpg`] } : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/resources/${resource.slug}` },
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
                  { label: "Resources", href: "/resources" },
                  { label: resource.title },
                ]}
              />
              <h1>{resource.title}</h1>
              <div className="ax-article__meta">
                <span>
                  <Layers size={14} aria-hidden="true" /> {label}
                </span>
                <span>
                  <Clock size={14} aria-hidden="true" /> {resource.readTime} read
                </span>
                <span>
                  <RefreshCw size={14} aria-hidden="true" /> Updated{" "}
                  <time dateTime={isoDate(resource.updatedAt)}>{formatDate(resource.updatedAt)}</time>
                </span>
              </div>
              <p className="ax-article__lead">{resource.description}</p>
            </header>

            {resource.coverImageUrl && !embedUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resource.coverImageUrl}
                alt={resource.title}
                className="ax-article__cover"
              />
            )}

            {embedUrl && <VideoEmbed embedUrl={embedUrl} title={resource.title} />}

            {!embedUrl && linkableVideoUrl && (
              <div className="ax-video-cta">
                <p>
                  Video version
                  <span>This guide also has a video walkthrough hosted elsewhere.</span>
                </p>
                <a
                  className="ax-button ax-button--secondary"
                  href={linkableVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open video <ExternalLink size={16} aria-hidden="true" />
                </a>
              </div>
            )}

            <div className="ax-article__body">
              <Markdown content={resource.contentMarkdown} />
            </div>

            {resource.tags.length > 0 && (
              <div className="ax-article__tags">
                <h2 className="sr-only">Topics</h2>
                <span className="ax-tag-row">
                  {resource.tags.map((tag) => (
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
          <section className="ax-related" aria-labelledby="related-resources">
            <div className="container">
              <h2 id="related-resources">Keep reading</h2>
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
