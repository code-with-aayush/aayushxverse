import type { Metadata } from "next";
import { FileText, Code2, BookOpen, MessageSquare, Wrench } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ScrollReveal, RevealStagger } from "@/components/ScrollReveal";
import { getHeaderUser } from "@/lib/header-user";
import { SITE_URL } from "@/lib/content";

const TITLE = "Developer Tools in Progress";
const DESCRIPTION =
  "Aayushxverse is planning free browser-based tools for student and early-career developers. The tools library is not available yet.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/tools` },
  robots: { index: false, follow: true },
  openGraph: {
    title: `${TITLE} | Aayushxverse`,
    description: DESCRIPTION,
    url: `${SITE_URL}/tools`,
    siteName: "Aayushxverse",
    locale: "en_IN",
    type: "website",
  },
};

const TOOLS = [
  {
    icon: FileText,
    title: "README Generator",
    description:
      "Fill in your project details and get a clean, professional README.md - ready to copy or download.",
    slug: "readme-generator",
  },
  {
    icon: BookOpen,
    title: "SRS / Report Outline Generator",
    description:
      "Generate a structured Software Requirements Specification document for your college project submission.",
    slug: "srs-generator",
  },
  {
    icon: MessageSquare,
    title: "Viva Prep Flashcards",
    description:
      "Practice common viva questions on React, Next.js, databases, and more - with flip-card answers and progress tracking.",
    slug: "viva-simulator",
  },
  {
    icon: Code2,
    title: "Code Explainer",
    description:
      "Paste a code snippet and get a plain-English walkthrough of what it does, line by line.",
    slug: "code-explainer",
  },
  {
    icon: Wrench,
    title: "PRD Generator",
    description:
      "Answer a few questions about your product idea and get a structured PRD document you can share with your team.",
    slug: "prd-generator",
  },
];

export default async function ToolsPage() {
  const user = await getHeaderUser();

  return (
    <>
      <Header user={user} />
      <main id="main-content">
        <section className="ax-page-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Tools" }]} />
            <h1>
              Developer tools are <span>in progress.</span>
            </h1>
            <p className="ax-page-hero__lead">
              We are planning small utilities for README files, project reports, and
              viva preparation. The tools are not available yet; explore the published
              guides and study notes in the meantime.
            </p>
          </div>
        </section>

        <section className="ax-section" aria-labelledby="tools-list">
          <div className="container">
            <h2 id="tools-list" className="sr-only">
              Available tools
            </h2>
            <RevealStagger animation="fade-up" interval={120} baseDelay={80} className="ax-tool-grid">
              {TOOLS.map(({ icon: Icon, title, description }) => (
                <div key={title} className="ax-tool-card ax-tool-card--soon">
                  <div className="ax-tool-card__icon">
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <span className="ax-tool-card__badge">Coming soon</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              ))}
            </RevealStagger>

            <ScrollReveal animation="fade-up" delay={200}>
              <div className="ax-tool-notice">
              <Wrench size={20} aria-hidden="true" />
              <p>
                The tools library is still in progress. Follow{" "}
                <a
                  href="https://instagram.com/aayushxverse"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  @aayushxverse
                </a>{" "}
                for updates.
              </p>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
