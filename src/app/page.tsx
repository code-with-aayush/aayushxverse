import type { Metadata } from "next";
import { db } from "@/db";
import { projects, type Project, reviews } from "@/db/schema";
import { asc, eq, desc } from "drizzle-orm";
import { ProjectCatalog } from "@/components/ProjectCatalog";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HeroTyping } from "@/components/HeroTyping";
import { HeroVisual } from "@/components/HeroVisual";
import { FeedbackForm } from "@/components/FeedbackForm";
import { CustomBuildForm } from "@/app/custom-build/CustomBuildForm";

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
        <div className="hero__inner">
          <div className="hero-content animate-fade-in-up">
            <h1>
              We&apos;ll cover your Resume Projects.<br />
              <span className="hero-typing-line">You till then focus on your <HeroTyping /></span>
            </h1>
            <p className="hero-sub">
              Build. Deploy. Defend.
            </p>
            <div className="hero-actions">
              <a href="#projects" className="btn-primary">Browse Projects →</a>
              <a href="#custom-build" className="btn-secondary">Custom Build</a>
            </div>
          </div>
          <div className="animate-scale-in delay-200">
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
            <div className="section-head section-head--center" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <p className="section-label">Pricing</p>
              <div className="discount-badge" style={{ display: "inline-block", background: "rgba(56, 189, 248, 0.1)", color: "var(--accent)", border: "1px solid rgba(56, 189, 248, 0.2)", borderRadius: "20px", padding: "6px 14px", fontSize: "12px", fontWeight: 600, marginBottom: "16px" }}>
                ⚡ Limited Time Stunt: Discount applied for this Batch
              </div>
              <h2 id="pricing-title" className="section-title">One price. Pick the support level you want.</h2>
              <p className="section-desc">All plans include the full source code. Pay only for the support you need on top.</p>
            </div>

            <div className="plans-grid scroll-reveal">
              <div className="plan-card">
                <div>
                  <div className="plan-name">Code only</div>
                  <div className="plan-tagline">For self-starters</div>
                </div>
                <div className="plan-price">
                  <span className="plan-price__original" style={{ textDecoration: "line-through", color: "var(--text-mute)", fontSize: "14px", marginRight: "6px", fontWeight: 400 }}>₹1,999</span>
                  ₹999<span>/ project</span>
                </div>
                <ul className="plan-perks">
                  <li><span className="check">✓</span> Full source code via GitHub</li>
                  <li><span className="check">✓</span> README with setup instructions</li>
                  <li className="disabled"><span className="cross">✕</span> Setup assistance</li>
                  <li className="disabled"><span className="cross">✕</span> Deployment to Vercel</li>
                  <li className="disabled"><span className="cross">✕</span> Project documentation</li>
                  <li className="disabled"><span className="cross">✕</span> Live walkthrough call</li>
                </ul>
                <a href="#projects" className="plan-cta">Pick a project</a>
              </div>

              <div className="plan-card featured">
                <div>
                  <div className="plan-name">Complete</div>
                  <div className="plan-tagline">Code + setup + deploy</div>
                </div>
                <div className="plan-price">
                  <span className="plan-price__original" style={{ textDecoration: "line-through", color: "var(--text-mute)", fontSize: "14px", marginRight: "6px", fontWeight: 400 }}>₹2,499</span>
                  ₹1,499<span>/ project</span>
                </div>
                <ul className="plan-perks">
                  <li><span className="check">✓</span> Full source code via GitHub</li>
                  <li><span className="check">✓</span> Local machine setup help</li>
                  <li><span className="check">✓</span> GitHub repo configuration</li>
                  <li><span className="check">✓</span> Deployed to your Vercel account</li>
                  <li><span className="check">✓</span> Written project documentation</li>
                  <li className="disabled"><span className="cross">✕</span> Live walkthrough call</li>
                </ul>
                <a href="#projects" className="plan-cta">Pick a project</a>
              </div>

              <div className="plan-card">
                <div>
                  <div className="plan-name">Complete + Call</div>
                  <div className="plan-tagline">Everything, with a tutor</div>
                </div>
                <div className="plan-price">
                  <span className="plan-price__original" style={{ textDecoration: "line-through", color: "var(--text-mute)", fontSize: "14px", marginRight: "6px", fontWeight: 400 }}>₹2,999</span>
                  ₹1,999<span>/ project</span>
                </div>
                <ul className="plan-perks">
                  <li><span className="check">✓</span> Full source code via GitHub</li>
                  <li><span className="check">✓</span> Local machine setup help</li>
                  <li><span className="check">✓</span> GitHub repo configuration</li>
                  <li><span className="check">✓</span> Deployed to your Vercel account</li>
                  <li><span className="check">✓</span> Written project documentation</li>
                  <li><span className="check">✓</span> <strong>Google Meet walkthrough</strong> — explain everything live + Q&A</li>
                </ul>
                <a href="#projects" className="plan-cta">Pick a project</a>
              </div>

              <div className="plan-card custom-plan">
                <div>
                  <div className="plan-name">Custom build</div>
                  <div className="plan-tagline" style={{ color: "#71717A" }}>Your idea, built for you</div>
                </div>
                <div className="plan-price">
                  <span className="plan-price__original" style={{ textDecoration: "line-through", color: "var(--text-mute)", fontSize: "14px", marginRight: "6px", fontWeight: 400 }}>₹3,499</span>
                  ₹2,499<span>/ project</span>
                </div>
                <ul className="plan-perks">
                  <li><span className="check">✓</span> Built to your specifications</li>
                  <li><span className="check">✓</span> Aligned to your college&apos;s requirements</li>
                  <li><span className="check">✓</span> All Complete + Call deliverables</li>
                  <li><span className="check">✓</span> Local setup + Vercel deployment</li>
                  <li><span className="check">✓</span> Google Meet walkthrough + Q&A</li>
                  <li><span className="check">✓</span> Custom documentation for your project</li>
                </ul>
                <a href="#custom-build" className="plan-cta">Tell me your idea</a>
              </div>
            </div>
          </div>
        </section>

        {/* ── ABOUT / CREATOR ── */}
        <section id="about" className="section scroll-reveal" aria-labelledby="about-title">
          <div className="container">
            <div className="about-section-v2">
              <div className="about-card">
                <div className="about-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/aayush.png"
                    alt="Aayush — Tech Creator & Developer"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "20px",
                      display: "block",
                    }}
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
                  <div><h3>150+</h3><span>Posts</span></div>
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

                <h2 id="about-title">Building <span className="about-hl">portfolio-worthy</span><br />projects students are proud to showcase.</h2>

                <p style={{ marginBottom: "24px" }}>
                  I help B.Tech students build modern full-stack applications using technologies like Next.js, TypeScript, PostgreSQL, and AI. Every project comes with clean code, deployment guidance, documentation, GitHub setup, and viva support so you&apos;re ready to present it with confidence.
                </p>

                <div className="about-features">
                  <div className="about-feature">
                    <b>⚡ Modern Architecture</b>
                    Clean, scalable and easy-to-understand project structure.
                  </div>

                  <div className="about-feature">
                    <b>🚀 Modern Tech Stack</b>
                    Next.js, React, TypeScript, AI and PostgreSQL.
                  </div>

                  <div className="about-feature">
                    <b>🎓 Viva Ready</b>
                    Project explanation, documentation and deployment support.
                  </div>

                  <div className="about-feature">
                    <b>🤝 Personal Guidance</b>
                    Direct 1:1 support throughout your project journey.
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


        {/* ── WHAT YOU GET ── */}
        <section id="wug" className="section section--soft" aria-labelledby="wug-title">
          <div className="container">
            <div className="section-head">
              <p className="section-label">What you get</p>
              <h2 id="wug-title" className="section-title">Everything you need to own and explain the project</h2>
              <p className="section-desc">Not a ZIP and a prayer. Every project is delivered as a working product you can demo, defend, and walk through step-by-step.</p>
            </div>
            <div className="wug-grid">
              
              {/* Bento Card 1: Source Code (width 2/3) */}
              <div className="wug-card wug-card--large">
                <div className="wug-card__main">
                  <span className="wug-icon">💾</span>
                  <h4>Complete source code</h4>
                  <p>Full project codebase shared via private GitHub repo — clean, commented, structured like a real production app.</p>
                </div>
                <div className="wug-mock wug-mock--code">
                  <div className="wug-mock__code-line"><span className="c-blue">import</span> NextAuth <span className="c-blue">from</span> <span className="c-green">&quot;next-auth&quot;</span>;</div>
                  <div className="wug-mock__code-line"><span className="c-blue">export const</span> &#123; auth &#125; = NextAuth(&#123; ... &#125;);</div>
                </div>
              </div>

              {/* Bento Card 2: Local Setup (width 1/3) */}
              <div className="wug-card">
                <div className="wug-card__main">
                  <span className="wug-icon">⚙️</span>
                  <h4>Local setup support</h4>
                  <p>Get it running on your machine in under 30 minutes. Database, envs, dependencies — all sorted.</p>
                </div>
                <div className="wug-mock wug-mock--terminal">
                  <div className="wug-mock__terminal-line">$ npm run dev</div>
                  <div className="wug-mock__terminal-line c-green">✓ Ready in 1.2s</div>
                </div>
              </div>

              {/* Bento Card 3: Deployed live (width 1/3) */}
              <div className="wug-card">
                <div className="wug-card__main">
                  <span className="wug-icon">🌐</span>
                  <h4>Deployed to Vercel</h4>
                  <p>The project is deployed live to your own Vercel account. Share the URL with your evaluator on demo day.</p>
                </div>
                <div className="wug-mock wug-mock--status">
                  <span className="pulse-dot"></span>
                  <span className="url">mandi-live.vercel.app</span>
                </div>
              </div>

              {/* Bento Card 4: Documentation (width 2/3) */}
              <div className="wug-card wug-card--large">
                <div className="wug-card__main">
                  <span className="wug-icon">📘</span>
                  <h4>Written documentation</h4>
                  <p>Architecture decisions, data model, API routes, setup steps — written so you can defend the project in your viva.</p>
                </div>
                <div className="wug-mock wug-mock--docs">
                  <div className="wug-mock__doc-item"><span>1.</span> System Architecture</div>
                  <div className="wug-mock__doc-item"><span>2.</span> Database Schema</div>
                  <div className="wug-mock__doc-item"><span>3.</span> API Specifications</div>
                </div>
              </div>

              {/* Bento Card 5: Meet Walkthrough (width 1/2) */}
              <div className="wug-card wug-card--half">
                <div className="wug-card__main">
                  <span className="wug-icon">🎧</span>
                  <h4>Live walkthrough call</h4>
                  <p>Google Meet session where I walk through the codebase, explain decisions, and answer your questions.</p>
                </div>
                <div className="wug-mock wug-mock--meet">
                  <span className="meet-icon">📹</span>
                  <span className="meet-join">Join walkthrough call</span>
                </div>
              </div>

              {/* Bento Card 6: WhatsApp (width 1/2) */}
              <div className="wug-card wug-card--half">
                <div className="wug-card__main">
                  <span className="wug-icon">💬</span>
                  <h4>Post-delivery support</h4>
                  <p>Stuck after delivery? Ping me on WhatsApp. Quick fixes and clarifications are free, no time limit.</p>
                </div>
                <div className="wug-mock wug-mock--chat">
                  <div className="chat-bubble">Is this route secure?</div>
                  <div className="chat-bubble chat-bubble--reply">Yes, guarded by JWT check!</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── REVIEWS / FEEDBACK ── */}
        {approvedReviews.length > 0 && (
          <section id="reviews" className="section section--soft" aria-labelledby="reviews-title">
            <div className="container">
              <div className="section-head" style={{ textAlign: "center", margin: "0 auto 48px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                <p className="section-label">Testimonials</p>
                <h2 id="reviews-title" className="section-title">Trusted by BTech Students Across Batches</h2>
              </div>
              <div className="reviews-grid">
                {approvedReviews.map((review) => (
                  <div key={review.id} className="review-card">
                    <div className="review-stars" aria-label={`${review.stars} stars`}>
                      {Array.from({ length: review.stars }).map((_, i) => (
                        <span key={i} className="star">★</span>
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
            <div className="section-head section-head--center" style={{ textAlign: "center", margin: "0 auto 32px", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <p className="section-label">Custom Build</p>
              <h2 id="custom-build-title" className="section-title">Request a Custom Build</h2>
              <p className="section-desc">Fill out the details below to request a tailored project built specifically to your college Viva and layout specs.</p>
            </div>
            <CustomBuildForm />
          </div>
        </section>


      </main>

      <Footer />
    </>
  );
}
