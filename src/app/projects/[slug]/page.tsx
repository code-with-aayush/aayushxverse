import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { projects, type Project } from "@/db/schema";
import { eq } from "drizzle-orm";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProjectVisual } from "@/components/ProjectVisual";
import { auth } from "@/lib/auth";
import { DetailsBookCTA } from "@/components/DetailsBookCTA";

type Props = {
  params: Promise<{ slug: string }>;
};

import { FALLBACK_PROJECTS } from "@/lib/fallback-projects";

export async function generateStaticParams() {
  let slugs: string[] = [];
  try {
    const rows = await db
      .select({ slug: projects.slug })
      .from(projects)
      .where(eq(projects.status, "active"));
    slugs = rows.map((r) => r.slug);
  } catch {
    slugs = FALLBACK_PROJECTS.map((p) => p.slug);
  }
  return slugs.map((slug) => ({ slug }));
}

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
  } catch (error) {
    console.error("Metadata lookup failed, using fallback:", error);
  }

  if (!project) {
    project = FALLBACK_PROJECTS.find(p => p.slug === slug);
  }

  if (!project) return { title: "Project not found · DevProjects" };

  return {
    title: `${project.name} — BTech Final Year Project`,
    description: `${project.tagline} Full source code, documentation & viva support. Built with modern tech. Starting ₹999.`,
    alternates: { canonical: `https://aayushxverse.in/projects/${project.slug}` },
    openGraph: {
      title: `${project.name} — BTech Final Year Project`,
      description: project.tagline,
      url: `https://aayushxverse.in/projects/${project.slug}`,
      siteName: "DevProjects by Aayushxverse",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name} — BTech Project with Source Code`,
      description: project.tagline,
    },
  };
}

const CATEGORY_LABELS = {
  agri: "Agriculture",
  realestate: "Real Estate",
  health: "Health",
  finance: "Finance",
  legal: "Legal",
} as const;

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  let project: Project | undefined;
  try {
    const [dbProject] = await db
      .select()
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1);
    project = dbProject;
  } catch (error) {
    console.error("Project page lookup failed, using fallback:", error);
  }

  if (!project) {
    project = FALLBACK_PROJECTS.find(p => p.slug === slug);
  }

  if (!project || project.status !== "active") notFound();

  const session = await auth();
  const user = session?.user
    ? {
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        role: (session.user as { role?: "user" | "admin" }).role || "user",
      }
    : null;

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${project.name} — BTech Final Year Project`,
    description: project.tagline,
    url: `https://aayushxverse.in/projects/${project.slug}`,
    brand: { "@type": "Brand", name: "DevProjects" },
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <a
        href="#main-content"
        className="skip-link sr-only"
      >
        Skip to main content
      </a>

      <Header user={user} />

      <section className="project-detail__hero">
        <div className="project-detail__hero-inner">
          <Link href="/" className="project-detail__breadcrumb">← All projects</Link>
          <span className="category-pill" style={{ background: "rgba(255,255,255,0.08)", color: "#A1A1AA", borderColor: "rgba(255,255,255,0.14)" }}>
            {CATEGORY_LABELS[project.category]}
          </span>
          <h1 className="project-detail__title" style={{ marginTop: "12px" }}>{project.name}</h1>
          <p className="project-detail__tagline">{project.tagline}</p>
          <div className="project-detail__meta">
            <span className="project-detail__price">{project.price}</span>
            <DetailsBookCTA project={project} className="project-detail__cta">
              Book this project →
            </DetailsBookCTA>
          </div>
        </div>
      </section>

      <div className="project-detail__visual">
        <div className="project-detail__visual-frame">
          <ProjectVisual project={project} />
        </div>
      </div>

      <main id="main-content" className="project-detail__layout">
        <div className="project-detail__main">
          <h2>The problem</h2>
          <p>{project.problem}</p>

          <h2>What the project does</h2>
          <ul style={{ display: "flex", flexDirection: "column", gap: "10px", paddingLeft: 0, listStyle: "none" }}>
            {project.features.map((f, i) => (
              <li key={i} style={{ display: "flex", gap: "10px", fontSize: "15.5px", color: "var(--text-soft)", lineHeight: 1.6 }}>
                <span style={{ flexShrink: 0, marginTop: "8px", width: "4px", height: "4px", borderRadius: "50%", background: "var(--accent)" }} />
                {f}
              </li>
            ))}
          </ul>

          <h2>Why this is good for your viva</h2>
          <p>{project.interviewNote}</p>

          <h2>What you&apos;ll walk away with</h2>
          <ul style={{ display: "flex", flexDirection: "column", gap: "10px", paddingLeft: 0, listStyle: "none" }}>
            <li style={{ display: "flex", gap: "10px", fontSize: "15.5px", color: "var(--text-soft)" }}>✓ Full source code via private GitHub repo</li>
            <li style={{ display: "flex", gap: "10px", fontSize: "15.5px", color: "var(--text-soft)" }}>✓ Local environment setup (we run through it together if you pick the Complete or higher plan)</li>
            <li style={{ display: "flex", gap: "10px", fontSize: "15.5px", color: "var(--text-soft)" }}>✓ Deployment to your own Vercel account (Complete and above)</li>
            <li style={{ display: "flex", gap: "10px", fontSize: "15.5px", color: "var(--text-soft)" }}>✓ Written architecture + setup documentation (Complete and above)</li>
            <li style={{ display: "flex", gap: "10px", fontSize: "15.5px", color: "var(--text-soft)" }}>✓ Live Google Meet walkthrough (Complete + Call and Custom plans)</li>
          </ul>
        </div>

        <aside className="project-detail__sidebar">
          <h3>Tech stack</h3>
          <div className="tech-row" style={{marginBottom:"20px"}}>
            {project.tech.map((t, i) => (
              <span key={i} className="tech-tag">{t}</span>
            ))}
          </div>
          <DetailsBookCTA project={project} className="btn-primary">
            Book this project →
          </DetailsBookCTA>
          <p style={{ fontSize: "13px", color: "var(--text-mute)", marginTop: "14px" , lineHeight: 1.5 }}>
            No advance payment. Pay only after you approve the live demo.
          </p>
        </aside>
      </main>

      <Footer />
    </>
  );
}
