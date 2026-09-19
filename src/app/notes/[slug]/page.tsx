import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock, FileDown, Layers, RefreshCw } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Markdown } from "@/components/Markdown";
import { ContentCardGrid, type ContentCard } from "@/components/ContentCardGrid";
import { getHeaderUser } from "@/lib/header-user";
import { serializeJsonLd } from "@/lib/jsonld";
import { isSafeHttpsUrl } from "@/lib/uploads";
import {
  NOTE_CATEGORIES,
  SITE_URL,
  categoryLabel,
  formatDate,
  getNoteBySlug,
  isoDate,
  publishedNoteRefs,
  readingTime,
  relatedNotes,
} from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const note = await getNoteBySlug(slug).catch(() => undefined);
  if (!note) return { title: "Note not found", robots: { index: false, follow: false } };

  const url = `${SITE_URL}/notes/${note.slug}`;
  return {
    title: note.title,
    description: note.description,
    keywords: note.tags,
    alternates: { canonical: url },
    openGraph: {
      title: note.title,
      description: note.description,
      url,
      siteName: "Aayushxverse",
      locale: "en_IN",
      type: "article",
      publishedTime: note.createdAt.toISOString(),
      modifiedTime: note.updatedAt.toISOString(),
      ...(note.coverImageUrl ? { images: [{ url: note.coverImageUrl, width: 1280, height: 720, alt: note.title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: note.title,
      description: note.description,
      ...(note.coverImageUrl ? { images: [note.coverImageUrl] } : {}),
    },
  };
}

export default async function NoteDetailPage({ params }: Props) {
  const { slug } = await params;

  // Resolve the row before decoding the session, so a missing slug short-circuits
  // to notFound() without doing session work it will never use.
  const note = await getNoteBySlug(slug);

  if (!note) notFound();

  const user = await getHeaderUser();

  const label = categoryLabel(note.category, NOTE_CATEGORIES);
  // Only offer the download when a plain HTTPS address is stored, so a
  // javascript: or credentialed URL can never reach an href.
  const downloadUrl = note.downloadUrl && isSafeHttpsUrl(note.downloadUrl) ? note.downloadUrl : null;
  const related = await relatedNotes(note);

  const relatedCards: ContentCard[] = related.map((item) => ({
    id: item.id,
    href: `/notes/${item.slug}`,
    title: item.title,
    description: item.description,
    category: item.category,
    categoryLabel: categoryLabel(item.category, NOTE_CATEGORIES),
    hint: `${readingTime(item.contentMarkdown)} read`,
    tags: item.tags,
    coverImageUrl: item.coverImageUrl,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: note.title,
    description: note.description,
    articleSection: label,
    keywords: note.tags.join(", "),
    datePublished: note.createdAt.toISOString(),
    dateModified: note.updatedAt.toISOString(),
    inLanguage: "en-IN",
    isAccessibleForFree: true,
    ...(note.coverImageUrl ? { image: [note.coverImageUrl] } : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/notes/${note.slug}` },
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
                  { label: "Notes", href: "/notes" },
                  { label: note.title },
                ]}
              />
              <h1>{note.title}</h1>
              <div className="ax-article__meta">
                <span>
                  <Layers size={14} aria-hidden="true" /> {label}
                </span>
                <span>
                  <Clock size={14} aria-hidden="true" /> {readingTime(note.contentMarkdown)} read
                </span>
                <span>
                  <RefreshCw size={14} aria-hidden="true" /> Updated{" "}
                  <time dateTime={isoDate(note.updatedAt)}>{formatDate(note.updatedAt)}</time>
                </span>
              </div>
              <p className="ax-article__lead">{note.description}</p>
            </header>

            {note.coverImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={note.coverImageUrl}
                alt={note.title}
                className="ax-article__cover"
              />
            )}

            <div className="ax-article__body">
              <Markdown content={note.contentMarkdown} />
            </div>

            {downloadUrl && (
              <div className="ax-download-cta">
                <p>
                  Prefer an offline copy?
                  <span>
                    The full note is above - this is the same material as a file you can keep.
                  </span>
                </p>
                <a
                  className="ax-button ax-button--primary"
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Download note <FileDown size={17} aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </article>

        {relatedCards.length > 0 && (
          <section className="ax-related" aria-labelledby="related-notes">
            <div className="container">
              <h2 id="related-notes">More notes</h2>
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
