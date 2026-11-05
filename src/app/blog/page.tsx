import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContentDirectory } from "@/components/ContentDirectory";
import { ScrollReveal } from "@/components/ScrollReveal";
import type { ContentCard } from "@/components/ContentCardGrid";
import { getHeaderUser } from "@/lib/header-user";
import {
  POST_CATEGORIES,
  SITE_URL,
  categoryLabel,
  formatDate,
  isoDate,
  listPosts,
  readingTime,
} from "@/lib/content";

const TITLE = "Tech Articles for Student Developers";
const DESCRIPTION =
  "Practical articles on web development, learning to code, student projects, and early-career growth, written from hands-on experience.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    title: `${TITLE} | Aayushxverse`,
    description: DESCRIPTION,
    url: `${SITE_URL}/blog`,
    siteName: "Aayushxverse",
    locale: "en_IN",
    type: "website",
  },
};

export default async function BlogPage() {
  const [user, { items, failed }] = await Promise.all([getHeaderUser(), listPosts()]);

  const cards: ContentCard[] = items.map((post) => ({
    id: post.id,
    href: `/blog/${post.slug}`,
    title: post.title,
    description: post.excerpt,
    category: post.category,
    categoryLabel: categoryLabel(post.category, POST_CATEGORIES),
    hint: `${readingTime(post.contentMarkdown)} read`,
    displayDate: formatDate(post.publishedAt),
    isoDate: isoDate(post.publishedAt),
    tags: post.tags,
    coverImageUrl: post.coverImageUrl,
  }));

  return (
    <>
      <Header user={user} />
      <main id="main-content">
        <section className="ax-page-hero">
          <div className="container">
            <ScrollReveal animation="fade-up">
              <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />
              <h1>
                Practical tech articles for <span>students and developers.</span>
              </h1>
              <p className="ax-page-hero__lead">
                What I am learning as I build: decisions that turned out well, ones that did not, and
                the practical answers to questions students keep asking me. No listicles, no padding -
                just what I would tell a friend who asked.
              </p>
            </ScrollReveal>
          </div>
        </section>

        <section className="ax-section" aria-labelledby="blog-list">
          <div className="container">
            <ScrollReveal animation="fade-up" delay={100}>
              <h2 id="blog-list" className="sr-only">
                All articles
              </h2>
              <ContentDirectory
                items={cards}
                categories={POST_CATEGORIES}
                noun="articles"
                searchLabel="Search articles by title, topic, or tag"
                emptyTitle="The first articles are being written."
                emptyBody="Pieces on web development, project work, and getting through college without losing the plot are on the way."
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
