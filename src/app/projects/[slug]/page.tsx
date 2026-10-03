// src/app/projects/[slug]/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { eq, ne, and } from "drizzle-orm";
import { db } from "@/db";
import { projects, reviews, type Project, type Review } from "@/db/schema";
import { FALLBACK_PROJECTS } from "@/lib/fallback-projects";
import { auth } from "@/lib/auth";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProjectVisual } from "@/components/ProjectVisual";
import { ProjectDetailContent } from "@/components/ProjectDetailContent";
import { ProjectDetailSidebar } from "@/components/ProjectDetailSidebar";
import { ProjectCard } from "@/components/ProjectCard";
import { DetailsBookCTA } from "@/components/DetailsBookCTA";
import { serializeJsonLd } from "@/lib/jsonld";

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<string, string> = {
  agri: "Agriculture",
  realestate: "Real Estate",
  health: "Health",
  finance: "Finance",
  legal: "Legal",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  let project: Project | undefined;
  try {
    const [dbProject] = await db
      .select()
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1);
    project = dbProject;
  } catch {
    // Database connection fallback
  }

  if (!project) {
    project = FALLBACK_PROJECTS.find((p) => p.slug === slug);
  }

  if (!project) {
    return { title: "Project not found | Aayushxverse", robots: { index: false, follow: false } };
  }

  const categoryName = CATEGORY_LABELS[project.category] ?? project.category;

  const projectImage = `/projects/${project.slug}.png`;

  return {
    title: `${project.name} - BTech Final Year Project`,
    description: `${project.tagline} Clean source code, documentation & viva guidance. Built with modern full-stack tech. Starting ${project.price}.`,
    alternates: { canonical: `https://aayushxverse.in/projects/${project.slug}` },
    openGraph: {
      title: `${project.name} - BTech Final Year Project`,
      description: project.tagline,
      url: `https://aayushxverse.in/projects/${project.slug}`,
      siteName: "Aayushxverse",
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: projectImage,
          width: 1200,
          height: 630,
          alt: `${project.name} preview`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name} - BTech Project with Source Code`,
      description: project.tagline,
      images: [projectImage],
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  let project: Project | undefined;
  let related: Project[] = [];

  try {
    const [dbProject] = await db
      .select()
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1);
    project = dbProject;

    if (project) {
      related = await db
        .select()
        .from(projects)
        .where(ne(projects.slug, slug))
        .limit(3);
    }
  } catch {
    // DB fallback
  }

  if (!project) {
    project = FALLBACK_PROJECTS.find((p) => p.slug === slug);
    related = FALLBACK_PROJECTS.filter((p) => p.slug !== slug).slice(0, 3);
  }

  if (!project || project.status !== "active") notFound();

  // Fetch approved reviews for this project (for JSON-LD rich results)
  let approvedReviews: Review[] = [];
  try {
    approvedReviews = await db
      .select()
      .from(reviews)
      .where(and(eq(reviews.projectSlug, slug), eq(reviews.approved, true)))
      .limit(10);
  } catch {
    // Non-fatal — schema stays valid without reviews
  }

  const session = await auth();
  const user = session?.user
    ? {
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        role: (session.user as { role?: "user" | "admin" }).role || "user",
      }
    : null;

  const categoryName = CATEGORY_LABELS[project.category] ?? project.category;
  const isMajor = project.projectType === "major";

  const productSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${project.name} - BTech Final Year Project`,
    description: project.tagline,
    url: `https://aayushxverse.in/projects/${project.slug}`,
    brand: { "@type": "Brand", name: "Aayushxverse" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: "999",
      highPrice: "1999",
      offerCount: "3",
      availability: "https://schema.org/InStock",
    },
    category: "Educational Software",
  };

  // Only add review/aggregateRating if there are approved reviews
  if (approvedReviews.length > 0) {
    const totalStars = approvedReviews.reduce((sum, r) => sum + r.stars, 0);
    const avgRating = (totalStars / approvedReviews.length).toFixed(1);

    productSchema.review = approvedReviews.map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.name },
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.stars,
        bestRating: 5,
        worstRating: 1,
      },
      reviewBody: r.content,
      datePublished: r.createdAt.toISOString().split("T")[0],
    }));

    productSchema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: avgRating,
      reviewCount: approvedReviews.length,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(productSchema) }}
      />

      <Header user={user} />

      <main id="main-content">
        {/* ── Page Hero ── */}
        <section className="ax-page-hero" aria-labelledby="project-title">
          <div className="container">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Projects", href: "/projects" },
                { label: project.name },
              ]}
            />
            
            <h1 id="project-title">{project.name}</h1>
            <br></br><p className="ax-kicker mt-4">
              {categoryName} • {isMajor ? "Full Stack Major Project" : "Mini Project"}
            </p>
            <p className="ax-page-hero__lead">{project.tagline}</p>

            <div className="ax-project-hero__actions">
              <div className="ax-project-hero__price-badge">
                <span>Starting from</span>
                <strong>{project.price.replace(/^Starts\s+/i, "")}</strong>
              </div>
              
              <DetailsBookCTA project={project} className="ax-button ax-button--primary">
                <span>Book this project</span>
                <ArrowRight size={15} aria-hidden="true" />
              </DetailsBookCTA>
              <Link href="/custom-build" className="ax-button ax-button--secondary">
                <Sparkles size={14} aria-hidden="true" />
                <span>Custom build</span>
              </Link>
              
            </div>
          </div>
        </section>

        {/* ── App Visual Frame ── */}
        <section className="ax-project-showcase" aria-label="Project Preview">
          <div className="container">
            <div className="ax-project-frame">
              <div className="ax-project-frame__bar" aria-hidden="true">
                <div className="ax-project-frame__dots">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="ax-project-frame__title">{project.name} - Live System Interface</div>
              </div>
              <div className="ax-project-frame__viewport">
                <ProjectVisual project={project} />
              </div>
            </div>
          </div>
        </section>

        {/* ── Main Layout: Content + Sticky Sidebar ── */}
        <section className="ax-section" aria-labelledby="project-specs">
          <div className="container">
            <h2 id="project-specs" className="sr-only">
              Project details and booking
            </h2>
            <div className="ax-project-layout">
              <ProjectDetailContent project={project} />
              <ProjectDetailSidebar project={project} />
            </div>
          </div>
        </section>

        {/* ── Related Projects ── */}
        {related.length > 0 && (
          <section className="ax-related" aria-labelledby="related-heading">
            <div className="container">
              <div className="ax-split-head">
                <div>
                  <p className="ax-kicker">EXPLORE MORE</p>
                  <h2 id="related-heading">
                    Other projects you can <span>confidently explain.</span>
                  </h2>
                </div>
                <Link href="/projects" className="ax-text-link">
                  <span>View all projects</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <div className="ax-project-catalog__grid mt-8">
                {related.map((item) => (
                  <ProjectCard key={item.id} project={item} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
