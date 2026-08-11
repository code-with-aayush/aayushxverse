import type { Metadata } from "next";
import { db } from "@/db";
import { projects, type Project, reviews } from "@/db/schema";
import { asc, eq, desc } from "drizzle-orm";
import { ProjectCatalog } from "@/components/ProjectCatalog";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/Button";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { FeedbackForm } from "@/components/FeedbackForm";
import { CustomBuildForm } from "@/app/custom-build/CustomBuildForm";
import { Star, Quote, Lightbulb, Code, Rocket, MessageSquare } from "lucide-react";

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
    title: "BTech Final Year Projects with Source Code & Viva Support | DevProjects",
    description:
      "Buy production-grade BTech CSE final year projects with full source code, documentation, deployment & viva support. Built with Next.js, React, TypeScript, PostgreSQL. Starting ₹999.",
    alternates: {
      canonical: "https://aayushxverse.in",
    },
    openGraph: {
      title: "BTech Final Year Projects — Source Code, Docs & Viva Support",
      description:
        "Production-grade college projects built with modern tech. Source code ownership, deployed to your account, and defensible in your viva. Starting ₹999.",
      url: "https://aayushxverse.in",
      siteName: "DevProjects by Aayushxverse",
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "BTech Final Year Projects — Source Code & Viva Support",
      description: "Production-grade college projects. Built to defend, not just submit. Starting ₹999.",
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
      <Hero />

      <main id="main-content">
        {/* ── PROJECTS ── */}
        <section id="projects" className="section" aria-labelledby="catalog-title">
          <div className="container">
            <div className="section-head scroll-reveal">
              <p className="section-label">Project catalog</p>
              <h2 id="catalog-title" className="section-title">BTech Project <span className="text-gradient">Catalog</span></h2>
              <p className="section-desc">Each project solves a real-world problem with clean, production-level code. Build-ready, vetted, and fully defensible.</p>
            </div>

            <ProjectCatalog projects={activeProjects} />
          </div>
        </section>


        {/* ── PRICING ── */}
        <section id="pricing" className="section" aria-labelledby="pricing-title">
          <div className="container">
            <div className="section-head section-head--center" style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "48px" }}>
              <p className="section-label">Pricing</p>
              <h2 id="pricing-title" className="section-title" style={{ textAlign: "center" }}>Project Pricing — <span className="text-gradient">Starting ₹999</span></h2>
              <p className="section-desc" style={{ textAlign: "center" }}>No hidden fees. Pick a plan, get your project, and start building.</p>
            </div>

            <div className="plans-grid scroll-reveal">
              <div className="plan-card" style={{ display: "flex", flexDirection: "column" }}>
                <div>
                  <div className="plan-name">Code Only</div>
                  <div className="plan-tagline">For self-starters</div>
                </div>
                <div className="plan-price">
                  <span className="plan-price__strike">₹1,999</span>
                  <span className="plan-price__amount">₹999</span>
                  <span className="plan-price__unit">/ project</span>
                </div>
                <ul className="plan-perks" style={{ display: "flex", flexDirection: "column", gap: "12px", listStyle: "none", padding: 0 }}>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--rhine)", lineHeight: 1.5 }}><PlanCheck /> Full source code via GitHub</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--rhine)", lineHeight: 1.5 }}><PlanCheck /> README with setup instructions</li>
                </ul>
                <Button variant="primary" href="#projects" className="plan-cta" style={{ width: "100%", padding: 0, marginTop: "auto" }}>Get started →</Button>
              </div>

              <div className="plan-card featured">
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", gap: "8px" }}>
                    <div className="plan-name">Complete</div>
                    <span style={{ fontSize: "10px", fontWeight: 700, color: "#E8E4E2", background: "rgba(147,138,135,0.15)", padding: "4px 10px", borderRadius: "999px", textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>🔥 Most Popular</span>
                  </div>
                  <div className="plan-tagline" style={{ marginTop: "4px" }}>Code + setup + deploy</div>
                </div>
                <div className="plan-price">
                  <span className="plan-price__strike">₹2,499</span>
                  <span className="plan-price__amount">₹1,499</span>
                  <span className="plan-price__unit">/ project</span>
                </div>
                <ul className="plan-perks" style={{ display: "flex", flexDirection: "column", gap: "12px", listStyle: "none", padding: 0 }}>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", lineHeight: 1.5 }}><PlanCheck /> Full source code via GitHub</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", lineHeight: 1.5 }}><PlanCheck /> Local machine setup help</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", lineHeight: 1.5 }}><PlanCheck /> GitHub repo configuration</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", lineHeight: 1.5 }}><PlanCheck /> Deployed to your Vercel account</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", lineHeight: 1.5 }}><PlanCheck /> Written project documentation</li>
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
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--rhine)", lineHeight: 1.5 }}><PlanCheck /> Full source code via GitHub</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--rhine)", lineHeight: 1.5 }}><PlanCheck /> Local machine setup help</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--rhine)", lineHeight: 1.5 }}><PlanCheck /> GitHub repo configuration</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--rhine)", lineHeight: 1.5 }}><PlanCheck /> Deployed to your Vercel account</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--rhine)", lineHeight: 1.5 }}><PlanCheck /> Written project documentation</li>
                  <li style={{ display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "13.5px", color: "var(--rhine)", lineHeight: 1.5 }}><PlanCheck /> Google Meet walkthrough Q&A</li>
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
                    alt="Aayush — Tech Creator &amp; Developer"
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
              </div>

              <div className="about-right">
                <small style={{ color: "var(--storm)", fontSize: 11, fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase" }}>MEET THE BUILDER</small>

                <h2 id="about-title" style={{ fontSize: "clamp(1.8rem, 3.5vw, 2.5rem)", fontWeight: 700, letterSpacing: "-0.025em", lineHeight: 1.15, margin: "12px 0 20px", color: "#fff" }}>Building <span className="text-gradient">portfolio-worthy</span><br />projects students are proud to showcase.</h2>

                <p style={{ marginBottom: "24px", color: "var(--rhine)", lineHeight: 1.65 }}>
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

          </div>
        </section>


        {/* ── REVIEWS / FEEDBACK ── */}
        {approvedReviews.length > 0 && (
          <section id="reviews" className="relative section bg-black overflow-hidden" aria-labelledby="reviews-title">
            {/* Background grid */}
            <div
              className="absolute inset-0 pointer-events-none opacity-40"
              style={{
                backgroundImage: "linear-gradient(rgba(54,54,54,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(54,54,54,0.15) 1px, transparent 1px)",
                backgroundSize: "60px 60px",
                maskImage: "radial-gradient(ellipse 60% 50% at 50% 50%, black 40%, transparent 100%)",
                WebkitMaskImage: "radial-gradient(ellipse 60% 50% at 50% 50%, black 40%, transparent 100%)",
              }}
            />
            {/* Glow blob */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-storm/[0.02] blur-[120px] pointer-events-none" />

            <div className="container relative z-10">
              <div className="section-head section-head--center scroll-reveal">
                <p className="section-label">Testimonials</p>
                <h2 id="reviews-title" className="section-title">What students <span className="text-gradient">are saying</span></h2>
                <p className="section-desc">Real reviews from B.Tech students who defended these projects in their final-year viva.</p>
              </div>
              <div className="reviews-grid scroll-reveal">
                {approvedReviews.map((review) => (
                  <div key={review.id} className="review-card relative overflow-hidden group">
                    {/* Background glow on hover */}
                    <div className="absolute inset-0 bg-gradient-to-br from-storm/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    {/* Top row: stars and Quote icon */}
                    <div className="flex justify-between items-start mb-5">
                      <div className="review-stars flex gap-1" aria-label={`${review.stars} stars`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${i < review.stars
                                ? "text-storm fill-storm/20"
                                : "text-dgrey fill-none"
                              }`}
                          />
                        ))}
                      </div>
                      <Quote className="w-8 h-8 text-storm/10 group-hover:text-storm/20 transition-colors duration-300 transform -rotate-180" />
                    </div>

                    <p className="review-content relative z-10 text-sm text-rhine leading-relaxed mb-6">
                      &ldquo;{review.content}&rdquo;
                    </p>

                    <div className="review-meta flex items-center gap-3 pt-4 border-t border-dgrey/20">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-storm/10 to-rhine/10 border border-storm/20 flex items-center justify-center text-storm font-bold text-sm">
                        {review.name.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="review-name text-white font-semibold text-sm">{review.name}</span>
                        <span className="review-role text-xs text-rhine">{review.role}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── PUBLIC FEEDBACK FORM ── */}
        <section id="feedback" className="section bg-black" aria-labelledby="feedback-title">
          <div className="container" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div className="section-head section-head--center" style={{ textAlign: "center", margin: "0 auto 32px", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <p className="section-label">YOUR TURN</p>
              <h2 id="feedback-title" className="section-title">Share Your <span className="text-gradient">Experience</span></h2>
              <p className="section-desc" style={{ textAlign: "center", marginTop: "12px" }}>
                Used one of our projects? We&apos;d love to hear how it went.<br />
                Your feedback helps us improve.
              </p>
            </div>
            <FeedbackForm projects={activeProjects} />
          </div>
        </section>

        {/* ── CUSTOM BUILD ── */}
        <section id="custom-build" className="relative section bg-black overflow-hidden" aria-labelledby="custom-build-title">
          {/* Background grid */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-45" 
            style={{
              backgroundImage: "linear-gradient(rgba(54,54,54,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(54,54,54,0.15) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
              maskImage: "radial-gradient(ellipse 60% 50% at 50% 50%, black 40%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 60% 50% at 50% 50%, black 40%, transparent 100%)",
            }}
          />
          {/* Glow blob */}
          <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] rounded-full bg-storm/[0.02] blur-[100px] pointer-events-none" />

          <div className="container relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
              
              {/* Left Column: Description & Steps */}
              <div className="max-w-xl">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-6 h-[1.5px] bg-storm"></div>
                  <span className="text-storm text-xs font-semibold tracking-[0.2em] uppercase">Custom</span>
                </div>

                <h2 id="custom-build-title" className="text-4xl sm:text-5xl font-extrabold leading-[1.1] tracking-tight mb-6 text-white">
                  Need something <span className="text-gradient">custom?</span>
                </h2>

                <p className="text-rhine text-base sm:text-lg leading-relaxed mb-10">
                  Have a specific project idea? Need a project tailored to your course requirements? I&apos;ll build it from scratch just for you.
                </p>

                {/* Steps */}
                <div className="flex flex-col gap-6">
                  <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-xl bg-thamar border border-dgrey/30 flex items-center justify-center text-storm flex-shrink-0">
                      <Lightbulb className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold text-sm">Share your idea</h4>
                      <p className="text-rhine text-xs mt-1">Describe what you need — domain, features, tech stack preferences.</p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-xl bg-thamar border border-dgrey/30 flex items-center justify-center text-storm flex-shrink-0">
                      <Code className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold text-sm">I build it</h4>
                      <p className="text-rhine text-xs mt-1">Clean code, proper docs, and a video walkthrough — delivered to you.</p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-xl bg-thamar border border-dgrey/30 flex items-center justify-center text-storm flex-shrink-0">
                      <Rocket className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold text-sm">Ship it</h4>
                      <p className="text-rhine text-xs mt-1">You own it completely. Add it to your resume, portfolio, or submit it as-is.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Form Card */}
              <div className="w-full">
                <CustomBuildForm />
              </div>

            </div>
          </div>
        </section>


      </main>

      <Footer />
    </>
  );
}
