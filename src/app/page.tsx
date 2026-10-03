import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Code2, FileText, GraduationCap, Lightbulb, Newspaper } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ScrollReveal, RevealStagger } from "@/components/ScrollReveal";
import { auth } from "@/lib/auth";
import { getCachedHomePlatformData } from "@/lib/cached-queries";

export const metadata: Metadata = {
  title: "BTech Final Year Projects, Free Notes & Developer Resources",
  description: "Aayushxverse — verified BTech final year and mini projects with source code, viva support, and project report. Plus free notes, guides, and developer resources for students.",
  alternates: { canonical: "https://aayushxverse.in" },
  openGraph: {
    title: "Aayushxverse — BTech Projects with Source Code, Free Notes & Viva Support",
    description: "Verified BTech final year and mini projects with source code, viva Q&A, and documentation. Plus free notes and developer resources.",
    url: "https://aayushxverse.in",
    siteName: "Aayushxverse",
    locale: "en_IN",
    type: "website",
  },
};

const platformAreas = [
  { icon: Code2, eyebrow: "Build", title: "Projects with purpose", copy: "Practical full-stack projects you can understand, customise, and confidently explain.", href: "/projects", action: "Explore projects" },
  { icon: BookOpen, eyebrow: "Learn", title: "Guides that unblock you", copy: "Clear setup documentation and useful resources for the tools you see in real tech workflows.", href: "/resources", action: "Browse resources" },
  { icon: FileText, eyebrow: "Prepare", title: "Notes worth keeping", copy: "Concise cheat sheets, templates, and revision material for projects, interviews, and vivas.", href: "/notes", action: "Open notes" },
  { icon: Newspaper, eyebrow: "Read", title: "Ideas worth your time", copy: "Articles on web development, project work, and navigating college without losing the plot.", href: "/blog", action: "Read the blog" },
];

export default async function HomePage() {
  const [session, platformData] = await Promise.all([
    auth(),
    getCachedHomePlatformData(),
  ]);
  const { projects: visibleProjects, resources: featuredResources, notes: featuredNotes, posts: featuredPosts } = platformData;
  const user = session?.user ? { name: session.user.name, email: session.user.email, image: session.user.image, role: (session.user as { role?: "user" | "admin" }).role ?? "user" } : null;

  return <>
    <Header user={user} />
    <main id="main-content">
      {/* ─── HERO (CSS-animated on load, no ScrollReveal needed) ─── */}
      <section className="ax-hero" aria-labelledby="hero-title">
        <div className="ax-hero__glow ax-hero__glow--center" aria-hidden="true" />
        <div className="ax-hero__glow ax-hero__glow--left" aria-hidden="true" />
        <div className="ax-hero__glow ax-hero__glow--right" aria-hidden="true" />

        <div className="ax-hero__rings" aria-hidden="true">
          <div className="ax-hero__ring ax-hero__ring--outer" />
          <div className="ax-hero__ring ax-hero__ring--inner" />
        </div>

        <div className="ax-hero__stars" aria-hidden="true">
          <span className="ax-hero__star ax-hero__star--1" />
          <span className="ax-hero__star ax-hero__star--2" />
          <span className="ax-hero__star ax-hero__star--3" />
          <span className="ax-hero__star ax-hero__star--4" />
        </div>

        <div className="ax-hero__container">
          <Link href="/notes" className="ax-hero__float ax-hero__float--left" aria-label="Free Study Notes for curious minds">
            <FileText size={18} />
            <div>
              <p>Free Study Notes</p>
              <span>for curious minds</span>
            </div>
          </Link>

          <Link href="/projects" className="ax-hero__float ax-hero__float--right" aria-label="Clean Source Code with viva guidance">
            <Code2 size={18} />
            <div>
              <p>Clean Source Code</p>
              <span>with viva guidance</span>
            </div>
          </Link>

          <h1 id="hero-title" className="ax-hero__title">
            Welcome to <span className="ax-hero__title-accent">Aayushxverse</span>
          </h1>

          <p className="ax-hero__lead">
            A place to learn, build, and grow in tech-through practical projects, honest learning notes, clear setup guides, and little tools that make your journey easier.
          </p>

          <div className="ax-hero__actions">
            <Link href="/resources" className="ax-button ax-button--primary">
              Start exploring <ArrowRight size={16} />
            </Link>
            <Link href="/projects" className="ax-button ax-button--secondary">
              <Code2 size={16} /> Browse projects
            </Link>
            <Link href="/notes" className="ax-button ax-button--secondary">
              <FileText size={16} /> Free notes
            </Link>
          </div>

          <div className="ax-hero__proof">
            <span><span className="ax-hero__proof-dot" /><b>Practical code</b> you can explain</span>
            <span><span className="ax-hero__proof-dot" /><b>Free notes</b> you&apos;ll revisit</span>
            <span><span className="ax-hero__proof-dot" /><b>Setup guides</b> that unblock you</span>
          </div>
        </div>

        <div className="ax-hero__bottom-fade" aria-hidden="true" />
      </section>

      {/* ─── PLATFORM PILLARS ─── */}
      <section className="ax-section ax-intro" id="platform" aria-labelledby="platform-title"><div className="container">
        <ScrollReveal animation="fade-up">
          <div className="ax-section-head"><p className="ax-kicker">ONE PLACE. REAL PROGRESS.</p><h2 id="platform-title">Everything you need to <span>keep building.</span></h2><p>Choose the path that helps you today. The platform is designed to grow with you, from your first project to your next opportunity.</p></div>
        </ScrollReveal>
        <RevealStagger animation="fade-up" interval={120} baseDelay={100} className="ax-pillars">
          {platformAreas.map(({ icon: Icon, eyebrow, title, copy, href, action }) => <Link href={href} className="ax-pillar" key={title}><span className="ax-pillar__icon"><Icon size={22} /></span><p className="ax-pillar__eyebrow">{eyebrow}</p><h3>{title}</h3><p>{copy}</p><span className="ax-text-link">{action} <ArrowRight size={15} /></span></Link>)}
        </RevealStagger>
      </div></section>

      {/* ─── RESOURCES ─── */}
      <section className="ax-section ax-section--surface" id="resources" aria-labelledby="resources-title"><div className="container">
        <ScrollReveal animation="fade-up">
          <div className="ax-split-head"><div><p className="ax-kicker">LEARN WITH CLARITY</p><h2 id="resources-title">Practical guides for the <span>things you&apos;re building.</span></h2></div><Link href="/resources" className="ax-text-link">All resources <ArrowRight size={15} /></Link></div>
        </ScrollReveal>
        <RevealStagger animation="fade-up" interval={130} baseDelay={80} className="ax-resource-grid">
          {featuredResources.length ? featuredResources.map((resource) => <Link key={resource.id} href={`/resources/${resource.slug}`} className="ax-resource-card"><p>{resource.category.replace("-", " ")}</p><h3>{resource.title}</h3><span>{resource.readTime} read <ArrowRight size={15} /></span></Link>) : <div className="ax-empty-card"><Lightbulb size={25} /><h3>New guides are on the way.</h3><p>Practical setup walkthroughs and tool guides are being written right now. Check back soon - or explore the projects in the meantime.</p></div>}
        </RevealStagger>
      </div></section>

      {/* ─── PROJECTS ─── */}
      <section className="ax-section" id="projects" aria-labelledby="projects-title"><div className="container">
        <ScrollReveal animation="fade-up">
          <div className="ax-split-head"><div><p className="ax-kicker">BUILD WITH INTENT</p><h2 id="projects-title">Projects that give you more than <span>a submission.</span></h2></div><Link href="/projects" className="ax-text-link">View all projects <ArrowRight size={15} /></Link></div>
        </ScrollReveal>
        <RevealStagger animation="fade-up" interval={130} baseDelay={80} className="ax-project-grid">
          {visibleProjects.map((project) => <Link href={`/projects/${project.slug}`} className="ax-project-preview" key={project.id}><div><span>{project.category}</span><h3>{project.name}</h3><p>{project.tagline}</p></div><div className="ax-project-preview__foot"><span>{project.tech.slice(0, 2).join(" · ")}</span><ArrowRight size={18} /></div></Link>)}
        </RevealStagger>
      </div></section>

      {/* ─── NOTES ─── */}
      <section className="ax-section ax-notes" id="notes" aria-labelledby="notes-title"><div className="container ax-notes__inner">
        <ScrollReveal animation="fade-right">
          <div><p className="ax-kicker">SAVE THE GOOD STUFF</p><h2 id="notes-title">Notes for the moments<br />you need <span>clarity fast.</span></h2><br></br> <p>Useful templates, revision sheets, and explanations-kept readable and freely available on the web.</p> <br></br> <Link href="/notes" className="ax-button ax-button--secondary">Explore free notes <ArrowRight size={17} /></Link></div>
        </ScrollReveal>
        <ScrollReveal animation="fade-left" delay={150}>
          <div className="ax-notes__stack">{featuredNotes.length ? featuredNotes.map((note, index) => <Link href={`/notes/${note.slug}`} className={`ax-note-card ax-note-card--${index + 1}`} key={note.id}><span>{note.category.replace("-", " ")}</span><h3>{note.title}</h3><ArrowRight size={17} /></Link>) : <div className="ax-note-card ax-note-card--1"><span>your knowledge base</span><h3>Free notes will live here.</h3><FileText size={19} /></div>}</div>
        </ScrollReveal>
      </div></section>

      {/* ─── BLOG ─── */}
      <section className="ax-section ax-section--surface" id="blog" aria-labelledby="articles-title"><div className="container">
        <ScrollReveal animation="fade-up">
          <div className="ax-split-head"><div><p className="ax-kicker">FROM THE JOURNAL</p><h2 id="articles-title">Useful ideas, explained <span>without noise.</span></h2></div><Link href="/blog" className="ax-text-link">Read the blog <ArrowRight size={15} /></Link></div>
        </ScrollReveal>
        <RevealStagger animation="fade-up" interval={130} baseDelay={80} className="ax-article-grid">
          {featuredPosts.length ? featuredPosts.map((post) => <Link href={`/blog/${post.slug}`} className="ax-article-card" key={post.id}><p>{post.category.replace("-", " ")}</p><h3>{post.title}</h3><span>Read article <ArrowRight size={15} /></span></Link>) : <div className="ax-empty-card"><GraduationCap size={25} /><h3>The journal is just getting started.</h3><p>Articles on web development, careers, and building projects you can actually explain are coming soon.</p></div>}
        </RevealStagger>
      </div></section>

      {/* ─── CTA ─── */}
      <section className="ax-section ax-cta">
        <ScrollReveal animation="scale">
          <div className="container"><div className="ax-cta__inner"><div><p className="ax-kicker">YOUR NEXT STEP STARTS HERE</p><h2>Build something you&apos;re<br /><span>proud to explain.</span></h2></div><Link href="/projects" className="ax-button ax-button--light">Find your next project <ArrowRight size={17} /></Link></div></div>
        </ScrollReveal>
      </section>
    </main>
    <Footer />
  </>;
}
