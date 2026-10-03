// src/app/projects/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Check, ChevronRight, ShieldCheck, Star } from "lucide-react";
import { getCachedActiveProjects, getCachedApprovedReviews } from "@/lib/cached-queries";
import { FALLBACK_PROJECTS } from "@/lib/fallback-projects";
import { auth } from "@/lib/auth";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProjectCatalog } from "@/components/ProjectCatalog";
import { ScrollReveal, RevealStagger } from "@/components/ScrollReveal";
import { FeedbackForm } from "@/components/FeedbackForm";

export const metadata: Metadata = {
  title: "BTech Final Year & Mini Projects with Source Code, Report & Viva Support",
  description:
    "Buy verified BTech final year and mini projects with clean source code, project report, SRS documentation, deployment guide, and viva Q&A. Built with Next.js, React, Node.js & more.",
  alternates: { canonical: "https://aayushxverse.in/projects" },
  keywords: [
    "BTech final year project with source code",
    "BTech mini project with source code",
    "final year project source code India",
    "CSE final year project with documentation",
    "full stack project for college submission",
    "btech project with viva questions",
    "buy btech project source code",
    "Next.js final year project",
    "MERN stack final year project",
  ],
  openGraph: {
    title: "BTech Final Year & Mini Projects with Source Code, Report & Viva Support",
    description:
      "Verified BTech projects with clean source code, project report, SRS documentation, and viva Q&A. Built with Next.js, React, Node.js & more.",
    url: "https://aayushxverse.in/projects",
    siteName: "Aayushxverse",
    locale: "en_IN",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "BTech Projects with Source Code — Aayushxverse" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "BTech Final Year & Mini Projects with Source Code & Viva Support",
    description:
      "Verified BTech projects with clean source code, documentation, and viva Q&A. Built with Next.js, React, Node.js & more.",
    images: ["/og-image.png"],
  },
};

const plans = [
  {
    name: "Code Only",
    price: "₹999",
    note: "For self-starters",
    items: ["Full source code via GitHub", "README with setup instructions"],
  },
  {
    name: "Complete",
    price: "₹1,499",
    note: "Code, setup and deployment",
    featured: true,
    items: [
      "Everything in Code Only",
      "Local setup support",
      "GitHub configuration",
      "Deployment guidance",
      "Project documentation",
    ],
  },
  {
    name: "Complete + Call",
    price: "₹1,999",
    note: "Everything, with walkthrough support",
    items: ["Everything in Complete", "Google Meet walkthrough", "Viva Q&A support"],
  },
];

export default async function ProjectsPage() {
  const [session, activeProjects, approvedReviews] = await Promise.all([
    auth(),
    getCachedActiveProjects(),
    getCachedApprovedReviews(),
  ]);

  const displayProjects = activeProjects.length ? activeProjects : FALLBACK_PROJECTS;
  const user = session?.user
    ? {
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        role: (session.user as { role?: "user" | "admin" }).role ?? "user",
      }
    : null;

  return (
    <>
      <Header user={user} />
      <main id="main-content">
        <section className="ap-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Projects" }]} />
            {/* <p className="ax-kicker mt-5">AAYUSHXVERSE PROJECTS</p> */}
            <h1>
              BTech Final Year & Mini Projects <span>with Source Code & Viva Support</span>
            </h1>
            <p>
              Verified full-stack projects with clean source code, project report, SRS
              documentation, and viva Q&amp;A — so you can build it, understand it, and
              confidently explain it.
            </p>
            <div className="ap-hero__trust">
              <span>
                <ShieldCheck size={16} /> Clear scope
              </span>
              <span>
                <ShieldCheck size={16} /> Modern stacks
              </span>
              <span>
                <ShieldCheck size={16} /> Learning-first support
              </span>
            </div>
          </div>
        </section>

        <section className="ax-section" aria-labelledby="catalog-title">
          <div className="container">
            <ScrollReveal animation="fade-up">
              <div className="ax-split-head">
                <div>
                  <p className="ax-kicker">FIND YOUR FIT</p>
                  <h2 id="catalog-title">
                    The project <span>catalogue.</span>
                  </h2>
                </div>
                <p className="ap-note">Choose a project you can adapt, learn from, and make your own.</p>
              </div>
            </ScrollReveal>
            <ProjectCatalog projects={displayProjects} />
          </div>
        </section>

        <section className="ax-section ax-section--surface" id="pricing" aria-labelledby="pricing-title">
          <div className="container">
            <ScrollReveal animation="fade-up">
              <div className="ax-section-head">
                <p className="ax-kicker">SIMPLE, CLEAR PRICING</p>
                <h2 id="pricing-title">
                  Pick the support that <span>fits your journey.</span>
                </h2>
                <p>
                  Every option begins with a project you can understand. Choose additional setup or
                  walkthrough support only when you need it.
                </p>
              </div>
            </ScrollReveal>
            <RevealStagger animation="fade-up" interval={150} baseDelay={100} className="ap-pricing">
              {plans.map((plan) => (
                <article
                  key={plan.name}
                  className={`ap-plan ${plan.featured ? "ap-plan--featured" : ""}`}
                >
                  {plan.featured && <span className="ap-plan__badge">Most chosen</span>}
                  <p>{plan.name}</p>
                  <h3>
                    {plan.price}
                    <small> / project</small>
                  </h3>
                  <span>{plan.note}</span>
                  <ul>
                    {plan.items.map((item) => (
                      <li key={item}>
                        <Check size={16} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </RevealStagger>
          </div>
        </section>

        <section className="ax-section ax-section--surface" id="custom-build" aria-labelledby="custom-title">
          <ScrollReveal animation="scale">
            <div className="container">
              <div className="ap-custom">
                <div>
                  <p className="ax-kicker">HAVE A SPECIFIC IDEA?</p>
                  <h2>
                    Your requirement.
                    <br />
                    <span>Built with intention.</span>
                  </h2>
                  <p>
                    For a custom domain, college requirement, or preferred tech stack, tell me what you
                    are trying to build.
                  </p>
                </div>
                <Link href="/custom-build" className="ax-button ax-button--primary">
                  <span>Request a custom build</span>
                  <ChevronRight size={17} />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* ── TESTIMONIALS ── */}
        <section className="ax-section" id="testimonials" aria-labelledby="testimonials-title">
          {/* Scoped critical styles - ensures grid renders even if global CSS HMR is stale */}
          <style>{`
            .ap-reviews-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:48px}
            @media(max-width:1024px){.ap-reviews-grid{grid-template-columns:repeat(2,1fr)}}
            @media(max-width:640px){.ap-reviews-grid{grid-template-columns:1fr}}
            .ap-review-card{display:flex;flex-direction:column;gap:16px;padding:26px;border:1px solid var(--line);border-radius:14px;background:var(--card);transition:transform .22s ease,border-color .22s ease,box-shadow .22s ease}
            .ap-review-card:hover{transform:translateY(-4px);border-color:var(--line-2);box-shadow:0 14px 32px -10px rgba(0,0,0,.4)}
            .ap-review-card__stars{display:flex;align-items:center;gap:3px}
            .ap-review-card__star--filled{color:var(--accent)}
            .ap-review-card__star--empty{color:var(--line-2)}
            .ap-review-card__quote{flex:1;margin:0;font-size:14px;line-height:1.75;color:var(--text-soft);font-style:italic}
            .ap-review-card__author{display:flex;align-items:center;gap:11px;padding-top:16px;border-top:1px solid var(--line)}
            .ap-review-card__avatar{width:36px;height:36px;border-radius:50%;background:var(--accent-bg);color:var(--accent);font-family:var(--display);font-size:15px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0}
            .ap-review-card__name{font-size:13.5px;font-weight:650;color:var(--text);margin:0;font-family:var(--display)}
            .ap-review-card__role{font-size:11.5px;color:var(--text-mute);margin:2px 0 0;font-family:var(--mono);letter-spacing:.03em}
            .ap-reviews-empty{margin-top:48px;display:flex;flex-direction:column;align-items:center;gap:10px;padding:60px 24px;border:1px dashed var(--line);border-radius:14px;text-align:center}
            .ap-reviews-empty__icon{font-size:32px;color:var(--line-2);line-height:1}
            .ap-reviews-empty p{color:var(--text-soft);font-size:15px;font-weight:600;margin:0}
            .ap-reviews-empty span{color:var(--text-mute);font-size:13px}
          `}</style>
          <div className="container">
            <ScrollReveal animation="fade-up">
              <div className="ax-section-head">
                <p className="ax-kicker">WHAT STUDENTS SAY</p>
                <h2 id="testimonials-title">
                  Real results from <span>real students.</span>
                </h2>
                <p>
                  Every review is from someone who built a project, presented it, and came back to say
                  thanks. Unfiltered, unsponsored.
                </p>
              </div>
            </ScrollReveal>

            {approvedReviews.length > 0 ? (
              <div className="ap-reviews-grid">
                {approvedReviews.map((review, i) => (
                  <article
                    key={review.id}
                    className="ap-review-card ax-reveal ax-reveal--fade-up ax-revealed"
                    style={{ animationDelay: `${i * 80}ms` }}
                  >
                    <div className="ap-review-card__stars" aria-label={`Rated ${review.stars} out of 5`}>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={14}
                          className={idx < review.stars ? "ap-review-card__star--filled" : "ap-review-card__star--empty"}
                          fill={idx < review.stars ? "currentColor" : "none"}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <blockquote className="ap-review-card__quote">
                      &ldquo;{review.content}&rdquo;
                    </blockquote>
                    <footer className="ap-review-card__author">
                      <span className="ap-review-card__avatar" aria-hidden="true">
                        {review.name.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p className="ap-review-card__name">{review.name}</p>
                        <p className="ap-review-card__role">{review.role}</p>
                      </div>
                    </footer>
                  </article>
                ))}
              </div>
            ) : (
              <div className="ap-reviews-empty">
                <span className="ap-reviews-empty__icon" aria-hidden="true">★</span>
                <p>Reviews from students are on their way.</p>
                <span>Be the first to share your experience below.</span>
              </div>
            )}
          </div>
        </section>

        {/* ── SHARE YOUR EXPERIENCE ── */}
        <section className="ax-section ax-section--surface" id="share-experience" aria-labelledby="share-title">
          <style>{`
            .ap-feedback-form{max-width:740px;margin:44px auto 0;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:clamp(28px,5vw,48px)}
          `}</style>
          <div className="container">
            <ScrollReveal animation="fade-up">
              <div className="ax-section-head">
                <p className="ax-kicker">SHARE YOUR EXPERIENCE</p>
                <h2 id="share-title">
                  Used a project? <span>Tell us how it went.</span>
                </h2>
                <p>
                  Your honest review helps other students pick the right project and helps us keep
                  improving. Takes about 60 seconds.
                </p>
              </div>
            </ScrollReveal>
            <FeedbackForm projects={displayProjects.map((p) => ({ slug: p.slug, name: p.name }))} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
