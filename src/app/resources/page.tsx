import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContentDirectory } from "@/components/ContentDirectory";
import { ScrollReveal } from "@/components/ScrollReveal";
import type { ContentCard } from "@/components/ContentCardGrid";
import { getHeaderUser } from "@/lib/header-user";
import { RESOURCE_CATEGORIES, SITE_URL, categoryLabel, listResources } from "@/lib/content";

const TITLE = "Developer Tool Guides & Web Dev Resources";
const DESCRIPTION =
  "Step-by-step guides to developer tools, AI coding assistants, and web development workflows for students and early-career developers.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/resources` },
  openGraph: {
    title: `${TITLE} | Aayushxverse`,
    description: DESCRIPTION,
    url: `${SITE_URL}/resources`,
    siteName: "Aayushxverse",
    locale: "en_IN",
    type: "website",
  },
};

export default async function ResourcesPage() {
  const [user, { items, failed }] = await Promise.all([getHeaderUser(), listResources()]);

  const cards: ContentCard[] = items.map((resource) => {
    // Fall back to the YouTube thumbnail if no explicit cover is set.
    const ytId = resource.videoUrl?.match(/(?:youtu\.be\/|v=)([^&?/]+)/)?.[1];
    const coverImageUrl = resource.coverImageUrl ?? (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null);
    return {
      id: resource.id,
      href: `/resources/${resource.slug}`,
      title: resource.title,
      description: resource.description,
      category: resource.category,
      categoryLabel: categoryLabel(resource.category, RESOURCE_CATEGORIES),
      hint: `${resource.readTime} read`,
      tags: resource.tags,
      coverImageUrl,
    };
  });

  return (
    <>
      <Header user={user} />
      <main id="main-content">
        <section className="ax-page-hero">
          <div className="container">
            <ScrollReveal animation="fade-up">
              <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Resources" }]} />
              <h1>
                Practical guides for developer <span>tools and workflows.</span>
              </h1>
              <p className="ax-page-hero__lead">
                Every guide here started as something I had to figure out myself - a setup that would
                not cooperate, a tool worth the switch, a workflow that finally stuck. They are written
                the way I wish they had been when I was searching for them: the steps that matter, in
                order, with the parts that usually go wrong called out.
              </p>
            </ScrollReveal>
          </div>
        </section>

        <section className="ax-section" aria-labelledby="resources-list">
          <div className="container">
            <ScrollReveal animation="fade-up" delay={100}>
              <h2 id="resources-list" className="sr-only">
                All resources
              </h2>
              <ContentDirectory
                items={cards}
                categories={RESOURCE_CATEGORIES}
                noun="guides"
                searchLabel="Search guides by title, topic, or tag"
                emptyTitle="The first guides are being written."
                emptyBody="Setup walkthroughs and tool guides are on the way. In the meantime, the projects section has working code you can read through."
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
