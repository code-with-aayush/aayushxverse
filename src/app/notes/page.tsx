import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContentDirectory } from "@/components/ContentDirectory";
import { ScrollReveal } from "@/components/ScrollReveal";
import type { ContentCard } from "@/components/ContentCardGrid";
import { getHeaderUser } from "@/lib/header-user";
import {
  NOTE_CATEGORIES,
  SITE_URL,
  categoryLabel,
  listNotes,
  readingTime,
} from "@/lib/content";

const TITLE = "Free Study Notes for Viva, Projects & Interviews";
const DESCRIPTION =
  "Free, readable notes for engineering students: viva preparation, full-stack fundamentals, college SRS and report structure, and interview revision.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/notes` },
  openGraph: {
    title: `${TITLE} | Aayushxverse`,
    description: DESCRIPTION,
    url: `${SITE_URL}/notes`,
    siteName: "Aayushxverse",
    locale: "en_IN",
    type: "website",
  },
};

export default async function NotesPage() {
  const [user, { items, failed }] = await Promise.all([getHeaderUser(), listNotes()]);

  const cards: ContentCard[] = items.map((note) => ({
    id: note.id,
    href: `/notes/${note.slug}`,
    title: note.title,
    description: note.description,
    category: note.category,
    categoryLabel: categoryLabel(note.category, NOTE_CATEGORIES),
    hint: `${readingTime(note.contentMarkdown)} read`,
    tags: note.tags,
    coverImageUrl: note.coverImageUrl,
  }));

  return (
    <>
      <Header user={user} />
      <main id="main-content">
        <section className="ax-page-hero">
          <div className="container">
            <ScrollReveal animation="fade-up">
              <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Notes" }]} />
              <h1>
                Notes for when you need <span>clarity fast.</span>
              </h1>
              <p className="ax-page-hero__lead">
                Revision sheets, structure templates, and plain explanations of the things that come up
                right before a viva, a submission, or an interview. Every note is readable in full on
                the page - no sign-up, no download required to get the answer you came for.
              </p>
            </ScrollReveal>
          </div>
        </section>

        <section className="ax-section" aria-labelledby="notes-list">
          <div className="container">
            <ScrollReveal animation="fade-up" delay={100}>
              <h2 id="notes-list" className="sr-only">
                All notes
              </h2>
              <ContentDirectory
                items={cards}
                categories={NOTE_CATEGORIES}
                noun="notes"
                searchLabel="Search notes by title or topic"
                emptyTitle="The notes library is being built."
                emptyBody="Viva questions, SRS templates, and revision sheets are being written up now. Check back shortly."
                loadFailed={failed}
              />
            </ScrollReveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
