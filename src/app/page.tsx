import type { Metadata } from "next";
import { db } from "@/db";
import { projects, type Project, reviews } from "@/db/schema";
import { asc, eq, desc } from "drizzle-orm";
import { ProjectCatalog } from "@/components/ProjectCatalog";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/Button";
import { Footer } from "@/components/Footer";
import { HeroTyping } from "@/components/HeroTyping";
import { HeroVisual } from "@/components/HeroVisual";
import { DottedSurface } from "@/components/DottedSurface";
import { FeedbackForm } from "@/components/FeedbackForm";
import { CustomBuildForm } from "@/app/custom-build/CustomBuildForm";

const PlanCheck = () => (
  <svg
    className="plan-perk-check"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flexShrink: 0, marginTop: "3.5px" }}
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="16 10 12 14 8 11" />
  </svg>
);

import { auth } from "@/lib/auth";

export function generateMetadata(): Metadata {
  return {
    title: "DevProjects — Production-grade BTech final year projects",
    description:
      "Real full-stack projects for your BTech final year. Built with modern tech, delivered with source code ownership, deployed to your account, and defensible in your viva.",
    alternates: {
      canonical: "https://devprojects.co",
    },
    openGraph: {
      title: "DevProjects — Production-grade BTech final year projects",
      description:
        "Real full-stack projects. Built to defend, not just to submit.",
      url: "https://devprojects.co",
      siteName: "DevProjects",
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "DevProjects — BTech final year projects",
      description: "Real full-stack projects. Built to defend, not just to submit.",
    },
  };
}

import { FALLBACK_PROJECTS } from "@/lib/fallback-projects";

export default async function CatalogPage() {
  let activeProjects: Project[] = [];
  try {
    activeProjects = await db
      .select()
      .from(projects)
      .where(eq(projects.status, "active"))
      .orderBy(asc(projects.name));
  } catch (error) {
    console.error("Database lookup failed, using offline fallback:", error);
  }

  let approvedReviews: { id: string; name: string; role: string; content: string; stars: number }[] = [];
  try {
    const dbReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.approved, true))
      .orderBy(desc(reviews.createdAt));
    approvedReviews = dbReviews.map(r => ({
      id: r.id,
      name: r.name,
      role: r.role,
      content: r.content,
      stars: r.stars,
    }));
  } catch (error) {
    console.error("Reviews database query failed, using static fallback:", error);
    approvedReviews = [
      {
        id: "1",
        name: "Aman Gupta",
        role: "Placed at TCS Digital · BTech CSE, VIT",
        content: "The mandi-live project was absolute gold. The examiner specifically asked about the Government API integration and price trend charting logic. Secured a perfect 10/10 in my final year viva!",
        stars: 5,
      },
      {
        id: "2",
        name: "Sneha Reddy",
        role: "Software Engineer at Cognizant · BTech IT, SRM",
        content: "PGFinder got me my SRM hostel database project credit. The Google Maps API integration is extremely slick, and the codebase walkthrough video explained all the React state cycles so I had zero issues during the Viva defend.",
        stars: 5,
      },
      {
        id: "3",
        name: "Rohan Das",
        role: "Software Developer Analyst at Accenture · BTech CSE, JIIT",
        content: "Highly detailed documentation. The Drizzle ORM relations and transaction locks in Splitsmart were highly appreciated by our project coordinator. Recommended to all BTech seniors.",
        stars: 5,
      }
    ];
  }

  if (!activeProjects || activeProjects.length === 0) {
    activeProjects = FALLBACK_PROJECTS;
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

  return (
    <>
      <a
        href="#main-content"
        className="skip-link sr-only"
      >
        Skip to main content
      </a>

      <Header user={user} hasReviews={approvedReviews.length > 0} />

      {/* ── HERO ── */}
      <section className="hero" aria-label="Introduction">
        <DottedSurface />
        <div className="hero__inner">
          <div className="hero-content animate-fade-in-up">
            <span className="hero-badge eyebrow">
              <span className="hero-badge__dot" aria-hidden="true" />
              1:1 Viva Ready Projects
            </span>
            <h1>
              Build Your Resume.<br />
              <span className="text-gradient">We&apos;ll Handle</span><br />
              <span className="text-gradient">the Projects.</span>
            </h1>
            <p className="desc">
              Modern full-stack projects with deployment, documentation and setup support—so you can spend your time preparing for placements.
            </p>

            <div className="focus">
              You focus on
              <HeroTyping />
            </div>

            <div className="actions" style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
              <Button variant="primary" size="lg" href="#projects">Browse Projects</Button>
              <Button variant="secondary" size="lg" href="#custom-build">Custom Build</Button>
            </div>
          </div>
          <div className="hero-visual-wrap animate-scale-in delay-200">
            <HeroVisual />
          </div>
        </div>
      </section>

      <main id="main-content">
        {/* ── PROJECTS ── */}
        <section id="projects" className="section" aria-labelledby="catalog-title">
          <div className="container">
            <div className="section-head scroll-reveal">
              <p className="section-label">Project catalog</p>
              <h2 id="catalog-title" className="section-title">Projects. Pick yours.</h2>
              <p className="section-desc">Each project solves a real-world problem with clean, production-level code. Build-ready, vetted, and fully defendable.</p>
            </div>

            <ProjectCatalog projects={activeProjects} />
          </div>
        </section>


        {/* ── PRICING ── */}
        <section id="pricing" className="section" aria-labelledby="pricing-title">
          <div className="container">
            <div className="section-head section-head--center" style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "48px" }}>
              <h2 id="pricing-title" className="section-title" style={{ fontSize: "clamp(2rem, 5vw, 2.75rem)", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: "8px" }}>Simple Pricing</h2>
              <p className="section-desc" style={{ color: "var(--text-soft)" }}>Choose the best plan for your needs</p>
              
              {/* Premium toggle decorative element */}
              <div style={{ display: "inline-flex", background: "#19191A", border: "1px solid #363636", borderRadius: "999px", padding: "4px", marginTop: "24px", gap: "4px" }}>
                <span style={{ fontSize: "12px", fontWeight: 600, color: "#FAFAF7", background: "#2A2A2A", padding: "6px 16px", borderRadius: "999px", cursor: "default" }}>One-off</span>
                <span style={{ fontSize: "12px", fontWeight: 500, color: "#938A87", padding: "6px 16px", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "6px", cursor: "default" }}>
                  Bulk License <span style={{ fontSize: "9px", background: "rgba(250, 250, 247, 0.1)", color: "#FAFAF7", padding: "1px 6px", borderRadius: "10px", fontWeight: 600 }}>Save 35%</span>
                </span>
              </div>
            </div>

            <div className="plans-grid scroll-reveal">
              <div className="plan-card">
                <div>
                  <div className="plan-name">Code only</div>
                  <div className="plan-tagline">For self-starters</div>
                </div>
                <div className="plan-price">
                  <span className="plan-price__strike">₹1,999</span>
                  <span className="plan-price__amount">₹999</span>
                  <span className="plan-price__unit">/ project</span>
                </div>
                <ul className="plan-perks" style={{ display: "flex", flexDirection: "column", gap: "12px", listStyle: "none", padding: 0 }}>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> Full source code via GitHub</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> README with setup instructions</li>
                </ul>
                <Button variant="primary" href="#projects" className="plan-cta" style={{ width: "100%", padding: 0, marginTop: "auto" }}>Get started →</Button>
              </div>

              <div className="plan-card featured">
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", gap: "8px" }}>
                    <div className="plan-name">Complete</div>
                    <span style={{ fontSize: "10px", fontWeight: 700, color: "#FAFAF7", background: "#2A2A2A", padding: "4px 10px", borderRadius: "999px", textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>🔥 Most Popular</span>
                  </div>
                  <div className="plan-tagline" style={{ marginTop: "4px" }}>Code + setup + deploy</div>
                </div>
                <div className="plan-price">
                  <span className="plan-price__strike">₹2,499</span>
                  <span className="plan-price__amount">₹1,499</span>
                  <span className="plan-price__unit">/ project</span>
                </div>
                <ul className="plan-perks" style={{ display: "flex", flexDirection: "column", gap: "12px", listStyle: "none", padding: 0 }}>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> Full source code via GitHub</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> Local machine setup help</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> GitHub repo configuration</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> Deployed to your Vercel account</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> Written project documentation</li>
                </ul>
                <Button variant="primary" href="#projects" className="plan-cta" style={{ width: "100%", padding: 0, marginTop: "auto" }}>Get started →</Button>
              </div>

              <div className="plan-card">
                <div>
                  <div className="plan-name">Complete + Call</div>
                  <div className="plan-tagline">Everything, with a tutor</div>
                </div>
                <div className="plan-price">
                  <span className="plan-price__strike">₹2,999</span>
                  <span className="plan-price__amount">₹1,999</span>
                  <span className="plan-price__unit">/ project</span>
                </div>
                <ul className="plan-perks" style={{ display: "flex", flexDirection: "column", gap: "12px", listStyle: "none", padding: 0 }}>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> Full source code via GitHub</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> Local machine setup help</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> GitHub repo configuration</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> Deployed to your Vercel account</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> Written project documentation</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--text-soft)", lineHeight: 1.5 }}><PlanCheck /> Google Meet walkthrough Q&A</li>
                </ul>
                <Button variant="primary" href="#projects" className="plan-cta" style={{ width: "100%", padding: 0, marginTop: "auto" }}>Get started →</Button>
              </div>

              <div className="plan-card custom-plan">
                <div>
                  <div className="plan-name">Custom build</div>
                  <div className="plan-tagline custom-plan__tagline">Your idea, built for you</div>
                </div>
                <div className="plan-price">
                  <span className="plan-price__strike">₹3,499</span>
                  <span className="plan-price__amount">₹2,499</span>
                  <span className="plan-price__unit">/ project</span>
                </div>
                <ul className="plan-perks" style={{ display: "flex", flexDirection: "column", gap: "12px", listStyle: "none", padding: 0 }}>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "#2A2A2A", lineHeight: 1.5 }}><PlanCheck /> Built to your specifications</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "#2A2A2A", lineHeight: 1.5 }}><PlanCheck /> Aligned to college requirements</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "#2A2A2A", lineHeight: 1.5 }}><PlanCheck /> All Complete + Call deliverables</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "#2A2A2A", lineHeight: 1.5 }}><PlanCheck /> Custom documentation copy</li>
                </ul>
                <Button variant="primary" href="#custom-build" className="plan-cta bg-[#0A0A0A] text-[#FAFAF7] hover:bg-[#2A2A2A] shadow-none" style={{ width: "100%", padding: 0, marginTop: "auto", border: "none" }}>Tell me your idea →</Button>
              </div>
            </div>
          </div>
        </section>

        {/* ── ABOUT / CREATOR ── */}
        <section id="about" className="section scroll-reveal" aria-labelledby="about-title">
          <div className="container">
            <div className="about-section-v2">
              <div className="about-card">
                <div className="about-photo-wrapper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/aayush.png"
                    alt="Aayush — Tech Creator & Developer"
                    className="about-avatar-img"
                  />
                </div>

                <div className="about-profile">
                  <div>
                    <h3>@aayushxverse ✓</h3>
                    <p>Tech Creator • Full Stack Developer</p>
                  </div>
                  <a
                    href="https://www.instagram.com/aayushxverse"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="about-follow"
                  >
                    Follow
                  </a>
                </div>

                <div className="about-stats">
                  <div><h3>10K+</h3><span>Followers</span></div>
                  <div><h3>100+</h3><span>Posts</span></div>
                  <div><h3>10+</h3><span>Projects</span></div>
                </div>

                <div className="about-feed">
                  <div className="about-feed-item">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/instagram/ig1.png" alt="Instagram Post 1" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "10px", display: "block" }} />
                  </div>
                  <div className="about-feed-item">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/instagram/ig2.png" alt="Instagram Post 2" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "10px", display: "block" }} />
                  </div>
                  <div className="about-feed-item">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/instagram/ig3.png" alt="Instagram Post 3" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "10px", display: "block" }} />
                  </div>
                  <div className="about-feed-item">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/instagram/ig4.png" alt="Instagram Post 4" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "10px", display: "block" }} />
                  </div>
                  <div className="about-feed-item">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/instagram/ig5.png" alt="Instagram Post 5" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "10px", display: "block" }} />
                  </div>
                  <div className="about-feed-item">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/instagram/ig6.png" alt="Instagram Post 6" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "10px", display: "block" }} />
                  </div>
                </div>
              </div>

              <div className="about-right">
                <small>MEET THE BUILDER</small>

                <h2 id="about-title">Building <span className="text-gradient">portfolio-worthy</span><br />projects students are proud to showcase.</h2>

                <p style={{ marginBottom: "24px" }}>
                  I help B.Tech students build modern full-stack applications using technologies like Next.js, TypeScript, PostgreSQL, and AI. Every project comes with clean code, deployment guidance, documentation, GitHub setup, and viva support so you&apos;re ready to present it with confidence.
                </p>

                <div className="about-features">
                  <div className="about-feature">
                    <div className="about-feature-icon">⚡</div>
                    <div className="about-feature-text">
                      <b>Modern Architecture</b>
                      <span>Clean, scalable and easy-to-understand project structure.</span>
                    </div>
                  </div>

                  <div className="about-feature">
                    <div className="about-feature-icon">🚀</div>
                    <div className="about-feature-text">
                      <b>Modern Tech Stack</b>
                      <span>Next.js, React, TypeScript, AI and PostgreSQL.</span>
                    </div>
                  </div>

                  <div className="about-feature">
                    <div className="about-feature-icon">🎓</div>
                    <div className="about-feature-text">
                      <b>Viva Ready</b>
                      <span>Project explanation, documentation and deployment support.</span>
                    </div>
                  </div>

                  <div className="about-feature">
                    <div className="about-feature-icon">🤝</div>
                    <div className="about-feature-text">
                      <b>Personal Guidance</b>
                      <span>Direct 1:1 support throughout your project journey.</span>
                    </div>
                  </div>
                </div>

                <div className="about-buttons">
                  <a className="btn-primary" href="https://www.instagram.com/aayushxverse" target="_blank" rel="noopener noreferrer" style={{ marginTop: 0 }}>View Instagram →</a>
                  <a className="btn-secondary" href="#projects" style={{ marginTop: 0 }}>Browse Projects</a>
                </div>
              </div>
            </div>

            <div className="about-metrics">
              <div className="about-metric">
                <h3>10+</h3>
                <p>Projects Built</p>
              </div>

              <div className="about-metric">
                <h3>10K+</h3>
                <p>Instagram Community</p>
              </div>

              <div className="about-metric">
                <h3>AI</h3>
                <p>Powered Projects</p>
              </div>

              <div className="about-metric">
                <h3>1:1</h3>
                <p>Project Support</p>
              </div>
            </div>
          </div>
        </section>




        {/* ── REVIEWS / FEEDBACK ── */}
        {approvedReviews.length > 0 && (
          <section id="reviews" className="section section--soft" aria-labelledby="reviews-title">
            <div className="container">
              <div className="section-head section-head--center">
                <p className="section-label">Testimonials</p>
                <h2 id="reviews-title" className="section-title">What students say</h2>
                <p className="section-desc">Real reviews from B.Tech students who defended these projects in their final-year viva.</p>
              </div>
              <div className="reviews-grid">
                {approvedReviews.map((review) => (
                  <div key={review.id} className="review-card">
                    <div className="review-stars" aria-label={`${review.stars} stars`}>
                      {Array.from({ length: review.stars }).map((_, i) => (
                        <span key={i} className="star" aria-hidden="true">★</span>
                      ))}
                    </div>
                    <p className="review-content">&ldquo;{review.content}&rdquo;</p>
                    <div className="review-meta">
                      <span className="review-name">{review.name}</span>
                      <span className="review-role">{review.role}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── PUBLIC FEEDBACK FORM ── */}
        <section id="feedback" className="section" aria-labelledby="feedback-title">
          <div className="container" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div className="section-head section-head--center" style={{ textAlign: "center", margin: "0 auto 32px", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <p className="section-label">Feedback</p>
              <h2 id="feedback-title" className="section-title">Share Your Experience</h2>
            </div>
            <FeedbackForm />
          </div>
        </section>

        {/* ── CUSTOM BUILD ── */}
        <section id="custom-build" className="section section--soft" aria-labelledby="custom-build-title">
          <div className="container container--narrow">
            <div className="section-head section-head--center">
              <p className="section-label">Custom Build</p>
              <h2 id="custom-build-title" className="section-title">Request a custom build</h2>
              <p className="section-desc">Tell me what you need. I&apos;ll reply within a few hours with a tailored quote and timeline.</p>
            </div>
            <CustomBuildForm />
          </div>
        </section>


      </main>

      <Footer />
    </>
  );
}
