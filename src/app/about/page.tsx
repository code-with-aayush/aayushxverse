// d:/Freelance Projects/clg projects/catalog/src/app/about/page.tsx
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  FileText,
  Mail,
  Newspaper,
  Terminal,
  Layers,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

// Brand icons not in lucide-react - defined as crisp SVG components
function GithubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function LinkedinIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function YoutubeIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function InstagramIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  );
}

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getHeaderUser } from "@/lib/header-user";
import { serializeJsonLd } from "@/lib/jsonld";
import { SITE_URL } from "@/lib/content";

const TITLE = "About";
const FULL_NAME = "About Aayush Prabhakar";
const DESCRIPTION =
  "Final year Computer Science student building real-world applications, exploring modern web architectures, and sharing practical projects, free guides, and notes.";
const CONTACT_EMAIL = "aayushxverse@gmail.com";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/about` },
  openGraph: {
    title: `${FULL_NAME} | Aayushxverse`,
    description: DESCRIPTION,
    url: `${SITE_URL}/about`,
    siteName: "Aayushxverse",
    locale: "en_IN",
    type: "profile",
  },
};

const socials = [
  {
    label: "GitHub",
    handle: "@code-with-aayush",
    href: "https://github.com/code-with-aayush",
    icon: GithubIcon,
  },
  {
    label: "LinkedIn",
    handle: "Aayush Prabhakar",
    href: "https://www.linkedin.com/in/aayush-prabhakar-424276278/",
    icon: LinkedinIcon,
  },
  {
    label: "YouTube",
    handle: "@aayushxverse",
    href: "https://youtube.com/@aayushxverse",
    icon: YoutubeIcon,
  },
  {
    label: "Instagram",
    handle: "@aayushxverse",
    href: "https://instagram.com/aayushxverse",
    icon: InstagramIcon,
  },
  {
    label: "Email",
    handle: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
    icon: Mail,
  },
];

const techStack = [
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "Express",
  "Python",
  "Django",
  "MongoDB",
  "PostgreSQL",
  "Tailwind CSS",
  "Vercel",
  "AWS",
];

const stats = [
  { value: "4+", label: "Years Coding", desc: "Building & shipping software" },
  { value: "7", label: "Curated Projects", desc: "Production-ready codebases" },
  { value: "100%", label: "Free Resources", desc: "Open guides, notes & tutorials" },
  { value: "Zero", label: "Paywalls", desc: "No email gates or locked posts" },
];

const principles = [
  {
    icon: Code2,
    title: "Built to Run, Documented to Understand",
    description:
      "Every project in the catalog isn't just an archive of code. It includes clean architecture, comprehensive setup guides, schema documentation, and viva prep so you can speak through every line with confidence.",
  },
  {
    icon: Sparkles,
    title: "Zero Gatekeeping by Default",
    description:
      "All semester notes, deployment walkthroughs, and architectural guides on this platform are completely free. No subscription models, no fake previews, and no required accounts to read knowledge.",
  },
  {
    icon: Layers,
    title: "Production Standards Over Toys",
    description:
      "Modern full-stack tech stacks - Next.js, Node, Python, MongoDB, PostgreSQL, and Tailwind - built using authentic engineering patterns rather than fragile, copy-pasted tutorial shortcuts.",
  },
  {
    icon: CheckCircle2,
    title: "Direct Support & Honest Feedback",
    description:
      "When someone reaches out about setup errors, architectural tradeoffs, or project defense questions, they get direct, personal technical support to understand how things work under the hood.",
  },
];

const platformLinks = [
  {
    href: "/projects",
    title: "Projects Catalog",
    desc: "Production-ready web applications with full source code, docs, and setup support.",
    icon: Code2,
    badge: "Verified Code",
  },
  {
    href: "/resources",
    title: "Guides & Resources",
    desc: "Step-by-step engineering guides covering deployment, databases, and viva defense.",
    icon: BookOpen,
    badge: "Free Access",
  },
  {
    href: "/notes",
    title: "Academic Notes",
    desc: "Concise, exam-tested CS semester notes built to revise concepts fast and accurately.",
    icon: FileText,
    badge: "Curated",
  },
  {
    href: "/blog",
    title: "Engineering Blog",
    desc: "Transparent breakdowns of real-world bugs, project builds, and technical insights.",
    icon: Newspaper,
    badge: "Articles",
  },
];

export default async function AboutPage() {
  const user = await getHeaderUser();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url: `${SITE_URL}/about`,
    name: FULL_NAME,
    description: DESCRIPTION,
    mainEntity: {
      "@type": "Person",
      name: "Aayush Prabhakar",
      url: SITE_URL,
      email: CONTACT_EMAIL,
      description: DESCRIPTION,
      knowsAbout: [
        "Web Development",
        "Full-Stack Development",
        "Next.js",
        "React",
        "Python",
        "Node.js",
        "MongoDB",
        "System Design",
      ],
      sameAs: [
        "https://github.com/code-with-aayush",
        "https://www.linkedin.com/in/aayush-prabhakar-424276278/",
        "https://instagram.com/aayushxverse",
        "https://youtube.com/@aayushxverse",
      ],
    },
  };

  return (
    <>
      <Header user={user} />
      <main id="main-content">
        <style>{`
          /* ── Container & Hero Base ── */
          .ax-about-page {
            position: relative;
            padding: clamp(32px, 5vw, 64px) 0 clamp(80px, 10vw, 130px);
            overflow: hidden;
          }

          .ax-about-ambient-glow {
            position: absolute;
            top: 60px;
            left: 50%;
            transform: translateX(-50%);
            width: min(1200px, 92vw);
            height: 520px;
            background: radial-gradient(circle, rgba(147, 138, 135, 0.14) 0%, rgba(96, 94, 94, 0.05) 45%, transparent 70%);
            pointer-events: none;
            z-index: 0;
            filter: blur(40px);
          }

          /* ── Main Bento Showcase Container ── */
          .ax-bento-hero {
            position: relative;
            z-index: 1;
            margin-top: 24px;
            border-radius: 28px;
            border: 1px solid rgba(255, 255, 255, 0.09);
            background: linear-gradient(180deg, rgba(25, 25, 26, 0.92) 0%, rgba(14, 14, 15, 0.98) 100%);
            backdrop-filter: blur(24px);
            -webkit-backdrop-filter: blur(24px);
            box-shadow: 0 28px 70px -15px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.1);
            padding: clamp(24px, 4.5vw, 56px);
            display: grid;
            grid-template-columns: 1.15fr 0.85fr;
            gap: clamp(32px, 4.5vw, 56px);
            align-items: start;
          }

          /* ── Left Column: Editorial & Info ── */
          .ax-bento-left {
            display: flex;
            flex-direction: column;
            gap: 28px;
          }

          .ax-bento-badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 6px 14px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.04);
            border: 1px solid rgba(255, 255, 255, 0.08);
            font-family: var(--mono);
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: var(--text-soft);
            width: fit-content;
          }

          .ax-bento-badge__dot {
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: #22c55e;
            box-shadow: 0 0 10px #22c55e;
            animation: ax-pulse-green 2s infinite ease-in-out;
          }

          @keyframes ax-pulse-green {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.4; transform: scale(0.85); }
          }

          .ax-bento-title {
            font-family: var(--display);
            font-size: clamp(2.2rem, 4.2vw, 3.8rem);
            font-weight: 750;
            letter-spacing: -0.045em;
            line-height: 1.04;
            color: #ffffff;
            margin: 0;
          }

          .ax-bento-title span {
            color: var(--storm);
            font-weight: 600;
          }

          .ax-bento-bio {
            font-size: clamp(15px, 1.4vw, 17px);
            color: var(--text-soft);
            line-height: 1.72;
            margin: 0;
            font-weight: 400;
          }

          /* Inset Bento Info Cards */
          .ax-bento-info-cards {
            display: grid;
            gap: 14px;
          }

          .ax-bento-subcard {
            padding: 20px 22px;
            border-radius: 16px;
            background: rgba(10, 10, 10, 0.4);
            border: 1px solid rgba(255, 255, 255, 0.055);
            transition: border-color 0.22s ease, background-color 0.22s ease;
          }

          .ax-bento-subcard:hover {
            border-color: rgba(255, 255, 255, 0.12);
            background: rgba(255, 255, 255, 0.02);
          }

          .ax-bento-subcard__header {
            display: flex;
            align-items: center;
            gap: 9px;
            margin-bottom: 9px;
          }

          .ax-bento-subcard__label {
            font-family: var(--mono);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: var(--storm);
            margin: 0;
          }

          .ax-bento-subcard__text {
            font-size: 13.5px;
            color: var(--text-soft);
            line-height: 1.62;
            margin: 0;
          }

          /* Tech Stack Badges inside bento */
          .ax-bento-stack-grid {
            display: flex;
            flex-wrap: wrap;
            gap: 7px;
            margin-top: 10px;
          }

          .ax-bento-stack-pill {
            display: inline-flex;
            align-items: center;
            padding: 4px 10px;
            border-radius: 7px;
            background: rgba(255, 255, 255, 0.04);
            border: 1px solid rgba(255, 255, 255, 0.08);
            font-family: var(--mono);
            font-size: 11.5px;
            color: #d1cbc8;
            font-weight: 500;
            letter-spacing: 0.01em;
            transition: all 0.2s ease;
          }

          .ax-bento-stack-pill:hover {
            border-color: var(--storm);
            color: #ffffff;
            background: rgba(147, 138, 135, 0.15);
            transform: translateY(-1px);
          }

          /* Action Buttons */
          .ax-bento-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 14px;
            align-items: center;
            padding-top: 4px;
          }

          .ax-cta-primary {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            padding: 14px 28px;
            border-radius: 999px;
            background: #E8E4E2;
            color: #0A0A0A;
            font-family: var(--sans);
            font-size: 14px;
            font-weight: 650;
            text-decoration: none;
            letter-spacing: -0.01em;
            border: 1px solid #ffffff;
            box-shadow: 0 4px 18px rgba(255, 255, 255, 0.15);
            transition: all 0.24s cubic-bezier(0.16, 1, 0.3, 1);
          }

          .ax-cta-primary:hover {
            transform: translateY(-2px);
            background: #ffffff;
            box-shadow: 0 8px 24px rgba(255, 255, 255, 0.25);
          }

          .ax-cta-secondary {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 14px 24px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.04);
            color: #E8E4E2;
            font-family: var(--sans);
            font-size: 14px;
            font-weight: 550;
            text-decoration: none;
            border: 1px solid rgba(255, 255, 255, 0.1);
            transition: all 0.2s ease;
          }

          .ax-cta-secondary:hover {
            border-color: rgba(255, 255, 255, 0.25);
            background: rgba(255, 255, 255, 0.08);
            transform: translateY(-1px);
          }

          /* ── Right Column: Profile Card (Direct inspiration from Casper Lightman design) ── */
          .ax-bento-right {
            position: sticky;
            top: 96px;
            padding: clamp(24px, 3vw, 36px);
            border-radius: 22px;
            background: rgba(10, 10, 10, 0.65);
            border: 1px solid rgba(255, 255, 255, 0.07);
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
          }

          /* Circular Avatar Frame with Accent Halo */
          .ax-avatar-container {
            position: relative;
            margin-bottom: 22px;
          }

          .ax-avatar-glow {
            position: absolute;
            inset: -8px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(147, 138, 135, 0.35) 0%, rgba(96, 94, 94, 0.1) 60%, transparent 80%);
            filter: blur(14px);
            z-index: 0;
            pointer-events: none;
          }

          .ax-avatar-ring {
            position: relative;
            z-index: 1;
            width: clamp(120px, 14vw, 144px);
            height: clamp(120px, 14vw, 144px);
            border-radius: 50%;
            padding: 4px;
            background: linear-gradient(145deg, rgba(255, 255, 255, 0.28) 0%, rgba(147, 138, 135, 0.4) 50%, rgba(255, 255, 255, 0.05) 100%);
            box-shadow: 0 16px 36px -8px rgba(0, 0, 0, 0.85);
          }

          .ax-avatar-image-wrap {
            width: 100%;
            height: 100%;
            border-radius: 50%;
            overflow: hidden;
            background: #19191a;
            position: relative;
          }

          .ax-profile-name {
            font-family: var(--display);
            font-size: clamp(20px, 2vw, 24px);
            font-weight: 700;
            letter-spacing: -0.025em;
            color: #ffffff;
            margin: 0 0 6px;
          }

          .ax-profile-role {
            font-family: var(--mono);
            font-size: 11px;
            font-weight: 650;
            letter-spacing: 0.13em;
            text-transform: uppercase;
            color: var(--storm);
            margin: 0 0 16px;
          }

          .ax-profile-pitch {
            font-size: 13px;
            color: var(--text-soft);
            line-height: 1.62;
            margin: 0 0 28px;
            max-width: 320px;
          }

          /* Social Links Rows */
          .ax-social-rows {
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .ax-social-row-link {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 16px;
            border-radius: 12px;
            background: rgba(25, 25, 26, 0.55);
            border: 1px solid rgba(255, 255, 255, 0.055);
            color: #E8E4E2;
            text-decoration: none;
            transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          }

          .ax-social-row-link:hover {
            background: rgba(147, 138, 135, 0.12);
            border-color: rgba(255, 255, 255, 0.2);
            transform: translateX(4px);
          }

          .ax-social-row-left {
            display: flex;
            align-items: center;
            gap: 12px;
            text-align: left;
          }

          .ax-social-icon-box {
            width: 34px;
            height: 34px;
            border-radius: 8px;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.08);
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--storm);
            flex-shrink: 0;
            transition: all 0.2s ease;
          }

          .ax-social-row-link:hover .ax-social-icon-box {
            color: #ffffff;
            background: rgba(147, 138, 135, 0.3);
            border-color: var(--storm);
          }

          .ax-social-row-title {
            font-size: 13.5px;
            font-weight: 600;
            color: #ffffff;
            margin: 0;
            line-height: 1.2;
          }

          .ax-social-row-handle {
            font-family: var(--mono);
            font-size: 11px;
            color: var(--text-mute);
            margin: 2px 0 0;
          }

          .ax-social-row-arrow {
            color: var(--text-mute);
            transition: transform 0.2s ease, color 0.2s ease;
          }

          .ax-social-row-link:hover .ax-social-row-arrow {
            color: #ffffff;
            transform: translate(2px, -2px);
          }

          /* ── Stats Strip ── */
          .ax-stats-section {
            margin-top: clamp(48px, 7vw, 84px);
          }

          .ax-stats-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 16px;
          }

          .ax-stat-card {
            padding: 24px 22px;
            border-radius: 16px;
            background: var(--card);
            border: 1px solid var(--line);
            text-align: left;
            transition: transform 0.2s ease, border-color 0.2s ease;
          }

          .ax-stat-card:hover {
            transform: translateY(-2px);
            border-color: var(--line-2);
          }

          .ax-stat-value {
            font-family: var(--display);
            font-size: clamp(2rem, 3.2vw, 2.75rem);
            font-weight: 750;
            letter-spacing: -0.04em;
            color: var(--text);
            line-height: 1;
            margin: 0 0 8px;
          }

          .ax-stat-label {
            font-weight: 650;
            font-size: 14px;
            color: var(--text);
            margin: 0 0 4px;
          }

          .ax-stat-desc {
            font-size: 12.5px;
            color: var(--text-mute);
            line-height: 1.5;
            margin: 0;
          }

          /* ── Engineering Philosophy Bento Grid ── */
          .ax-philosophy-section {
            margin-top: clamp(64px, 9vw, 110px);
          }

          .ax-section-eyebrow {
            font-family: var(--mono);
            font-size: 11.5px;
            font-weight: 650;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: var(--accent);
            margin: 0 0 10px;
          }

          .ax-section-heading {
            font-family: var(--display);
            font-size: clamp(1.8rem, 3.2vw, 2.6rem);
            font-weight: 700;
            letter-spacing: -0.04em;
            color: var(--text);
            margin: 0 0 16px;
          }

          .ax-section-heading span {
            color: var(--storm);
          }

          .ax-section-subhead {
            font-size: 16px;
            color: var(--text-soft);
            max-width: 620px;
            line-height: 1.65;
            margin: 0 0 36px;
          }

          .ax-principles-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 18px;
          }

          .ax-principle-card {
            padding: clamp(24px, 3.2vw, 32px);
            border-radius: 20px;
            background: var(--card);
            border: 1px solid var(--line);
            backdrop-filter: blur(12px);
            transition: all 0.24s ease;
          }

          .ax-principle-card:hover {
            border-color: var(--line-2);
            transform: translateY(-3px);
            box-shadow: 0 18px 40px -15px rgba(0, 0, 0, 0.4);
          }

          .ax-principle-icon-box {
            width: 44px;
            height: 44px;
            border-radius: 12px;
            background: var(--surface);
            border: 1px solid var(--line);
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--accent);
            margin-bottom: 20px;
          }

          .ax-principle-title {
            font-family: var(--display);
            font-size: 18px;
            font-weight: 650;
            letter-spacing: -0.025em;
            color: var(--text);
            margin: 0 0 10px;
          }

          .ax-principle-desc {
            font-size: 14px;
            color: var(--text-soft);
            line-height: 1.72;
            margin: 0;
          }

          /* ── Explore Platform Bento ── */
          .ax-explore-section {
            margin-top: clamp(64px, 9vw, 110px);
          }

          .ax-explore-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 16px;
          }

          .ax-explore-card {
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            min-height: 200px;
            padding: 24px;
            border-radius: 18px;
            background: var(--card);
            border: 1px solid var(--line);
            color: var(--text);
            text-decoration: none;
            transition: all 0.24s cubic-bezier(0.16, 1, 0.3, 1);
            position: relative;
            overflow: hidden;
          }

          .ax-explore-card:hover {
            transform: translateY(-4px);
            border-color: var(--accent);
            box-shadow: 0 16px 36px -10px rgba(0, 0, 0, 0.5);
          }

          .ax-explore-top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 24px;
          }

          .ax-explore-icon {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            background: var(--surface);
            border: 1px solid var(--line);
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--accent);
            transition: all 0.2s ease;
          }

          .ax-explore-card:hover .ax-explore-icon {
            color: var(--text);
            background: var(--accent-bg);
            border-color: var(--accent);
          }

          .ax-explore-badge {
            font-family: var(--mono);
            font-size: 10.5px;
            font-weight: 600;
            padding: 3px 8px;
            border-radius: 6px;
            background: var(--surface);
            border: 1px solid var(--line);
            color: var(--text-mute);
            letter-spacing: 0.03em;
          }

          .ax-explore-bottom {
            margin-top: auto;
          }

          .ax-explore-title-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            margin-bottom: 6px;
          }

          .ax-explore-title {
            font-family: var(--display);
            font-size: 16px;
            font-weight: 700;
            color: var(--text);
            margin: 0;
            letter-spacing: -0.02em;
          }

          .ax-explore-arrow {
            color: var(--text-mute);
            transition: transform 0.2s ease, color 0.2s ease;
          }

          .ax-explore-card:hover .ax-explore-arrow {
            color: var(--accent);
            transform: translate(2px, -2px);
          }

          .ax-explore-desc {
            font-size: 12.5px;
            color: var(--text-soft);
            line-height: 1.55;
            margin: 0;
          }

          /* ── Dedicated Light Theme Adaptations ── */
          html.light .ax-bento-hero {
            background: linear-gradient(180deg, #ffffff 0%, #faf8f6 100%);
            border: 1px solid var(--line);
            box-shadow: 0 20px 50px -15px rgba(43, 34, 29, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8);
          }

          html.light .ax-bento-badge {
            background: rgba(98, 89, 84, 0.06);
            border-color: var(--line);
            color: var(--text-soft);
          }

          html.light .ax-bento-title {
            color: var(--text);
          }

          html.light .ax-bento-title span {
            color: var(--storm);
          }

          html.light .ax-bento-subcard {
            background: var(--card-soft);
            border-color: var(--line);
          }

          html.light .ax-bento-subcard:hover {
            border-color: var(--line-2);
            background: #eae5e1;
          }

          html.light .ax-bento-stack-pill {
            background: #ffffff;
            border-color: var(--line);
            color: var(--text);
          }

          html.light .ax-bento-stack-pill:hover {
            border-color: var(--accent);
            color: var(--accent);
            background: var(--accent-bg);
          }

          html.light .ax-cta-primary {
            background: var(--text);
            color: #ffffff;
            border-color: var(--text);
            box-shadow: 0 4px 14px rgba(29, 26, 24, 0.15);
          }

          html.light .ax-cta-primary:hover {
            background: #000000;
            box-shadow: 0 8px 20px rgba(29, 26, 24, 0.25);
          }

          html.light .ax-cta-secondary {
            background: #ffffff;
            border-color: var(--line);
            color: var(--text);
          }

          html.light .ax-cta-secondary:hover {
            border-color: var(--line-2);
            background: var(--card-soft);
          }

          html.light .ax-bento-right {
            background: var(--card-soft);
            border-color: var(--line);
            box-shadow: none;
          }

          html.light .ax-avatar-ring {
            background: linear-gradient(145deg, rgba(104, 83, 73, 0.35) 0%, rgba(222, 216, 212, 0.8) 50%, rgba(104, 83, 73, 0.2) 100%);
            box-shadow: 0 12px 28px -6px rgba(43, 34, 29, 0.2);
          }

          html.light .ax-profile-name {
            color: var(--text);
          }

          html.light .ax-social-row-link {
            background: #ffffff;
            border-color: var(--line);
            color: var(--text);
          }

          html.light .ax-social-row-link:hover {
            background: var(--accent-bg);
            border-color: var(--accent);
          }

          html.light .ax-social-icon-box {
            background: var(--card-soft);
            border-color: var(--line);
            color: var(--accent);
          }

          html.light .ax-social-row-title {
            color: var(--text);
          }

          html.light .ax-stat-card {
            background: #ffffff;
            border-color: var(--line);
            box-shadow: var(--shadow-sm);
          }

          html.light .ax-principle-card {
            background: #ffffff;
            border-color: var(--line);
            box-shadow: var(--shadow-sm);
          }

          html.light .ax-explore-card {
            background: #ffffff;
            border-color: var(--line);
            box-shadow: var(--shadow-sm);
          }

          /* ── Responsive Queries ── */
          @media (max-width: 1024px) {
            .ax-bento-hero {
              grid-template-columns: 1fr;
              gap: 40px;
            }
            .ax-bento-right {
              position: static;
              max-width: 480px;
              margin: 0 auto;
              width: 100%;
            }
            .ax-stats-grid {
              grid-template-columns: repeat(2, 1fr);
            }
            .ax-explore-grid {
              grid-template-columns: repeat(2, 1fr);
            }
          }

          @media (max-width: 640px) {
            .ax-bento-hero {
              padding: 20px;
              border-radius: 20px;
            }
            .ax-principles-grid {
              grid-template-columns: 1fr;
            }
            .ax-stats-grid {
              grid-template-columns: 1fr;
            }
            .ax-explore-grid {
              grid-template-columns: 1fr;
            }
            .ax-bento-actions {
              flex-direction: column;
              align-items: stretch;
            }
            .ax-cta-primary,
            .ax-cta-secondary {
              width: 100%;
            }
          }
        `}</style>

        <div className="ax-about-page">
          <div className="ax-about-ambient-glow" aria-hidden="true" />
          <div className="container">
            {/* Breadcrumb Navigation */}
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />

            {/* ── 1. THE HERO BENTO SHOWCASE (Inspired by Casper Lightman design) ── */}
            <ScrollReveal animation="fade-up">
              <div className="ax-bento-hero">
                {/* Left Column: Insight, Bio & Metadata Sub-cards */}
                <div className="ax-bento-left">
                  <div className="ax-bento-badge">
                    <span className="ax-bento-badge__dot" aria-hidden="true" />
                    PORTFOLIO INSIGHT
                  </div>

                  <h1 className="ax-bento-title">
                    Aayush Prabhakar, <span>Full-Stack Developer &amp; Builder</span>
                  </h1>

                  <p className="ax-bento-bio">
                    Final year Computer Science student engineering production-grade web applications,
                    exploring high-performance software systems, and sharing transparent project codebases,
                    free guides, and honest academic notes with the community.
                  </p>

                  <div className="ax-bento-info-cards">
                    {/* Block 1: Focus */}
                    <div className="ax-bento-subcard">
                      <div className="ax-bento-subcard__header">
                        <Terminal size={14} className="text-storm" aria-hidden="true" />
                        <p className="ax-bento-subcard__label">CORE FOCUS &amp; CRAFT</p>
                      </div>
                      <p className="ax-bento-subcard__text">
                        Full-stack systems development, clean architectural documentation, developer tooling,
                        and building deployable end-to-end solutions that pass rigorous academic and production standards.
                      </p>
                    </div>

                    {/* Block 2: Tech Stack */}
                    <div className="ax-bento-subcard">
                      <div className="ax-bento-subcard__header">
                        <Layers size={14} className="text-storm" aria-hidden="true" />
                        <p className="ax-bento-subcard__label">PRIMARY TECH STACK</p>
                      </div>
                      <div className="ax-bento-stack-grid">
                        {techStack.map((tech) => (
                          <span key={tech} className="ax-bento-stack-pill">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Block 3: Availability */}
                    <div className="ax-bento-subcard">
                      <div className="ax-bento-subcard__header">
                        <span className="ax-bento-badge__dot" aria-hidden="true" />
                        <p className="ax-bento-subcard__label">CURRENT AVAILABILITY</p>
                      </div>
                      <p className="ax-bento-subcard__text">
                        Open for select freelance projects, technical architecture consultations, and collaborative
                        engineering opportunities across 2025/2026.
                      </p>
                    </div>
                  </div>

                  {/* Primary & Secondary Actions */}
                  <div className="ax-bento-actions">
                    <Link href="/projects" className="ax-cta-primary">
                      <span>Explore Projects</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                    <a href={`mailto:${CONTACT_EMAIL}`} className="ax-cta-secondary">
                      <Mail size={15} aria-hidden="true" />
                      <span>Get in touch</span>
                    </a>
                  </div>
                </div>

                {/* Right Column: Inset Profile Card with Photo & Social Rows */}
                <div className="ax-bento-right">
                  <div className="ax-avatar-container">
                    <div className="ax-avatar-glow" aria-hidden="true" />
                    <div className="ax-avatar-ring">
                      <div className="ax-avatar-image-wrap">
                        <Image
                          src="/aayush.png"
                          alt="Aayush Prabhakar portrait"
                          width={144}
                          height={144}
                          priority
                          style={{
                            objectFit: "cover",
                            objectPosition: "center 12%",
                            width: "100%",
                            height: "100%",
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <h2 className="ax-profile-name">Aayush Prabhakar</h2>
                  <p className="ax-profile-role">FULL-STACK DEVELOPER &bull; FINAL YEAR CSE</p>
                  <p className="ax-profile-pitch">
                    Partnering with future-facing developers to craft resilient software, clear documentation,
                    and production-grade projects.
                  </p>

                  {/* Sleek Social Rows */}
                  <div className="ax-social-rows">
                    {socials.map(({ label, handle, href, icon: Icon }) => (
                      <a
                        key={label}
                        href={href}
                        className="ax-social-row-link"
                        target={href.startsWith("mailto") ? undefined : "_blank"}
                        rel={href.startsWith("mailto") ? undefined : "noopener noreferrer"}
                        aria-label={`${label}: ${handle}`}
                      >
                        <div className="ax-social-row-left">
                          <div className="ax-social-icon-box" aria-hidden="true">
                            <Icon size={16} />
                          </div>
                          <div>
                            <p className="ax-social-row-title">{label}</p>
                            <p className="ax-social-row-handle">{handle}</p>
                          </div>
                        </div>
                        <ArrowUpRight size={16} className="ax-social-row-arrow" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* ── 2. IMPACT STATS STRIP ── */}
            <section className="ax-stats-section" aria-label="Key platform metrics">
              <ScrollReveal animation="fade-up" delay={80}>
                <div className="ax-stats-grid">
                  {stats.map(({ value, label, desc }) => (
                    <div key={label} className="ax-stat-card">
                      <p className="ax-stat-value">{value}</p>
                      <p className="ax-stat-label">{label}</p>
                      <p className="ax-stat-desc">{desc}</p>
                    </div>
                  ))}
                </div>
              </ScrollReveal>
            </section>

            {/* ── 3. ENGINEERING PRINCIPLES & PHILOSOPHY ── */}
            <section className="ax-philosophy-section" aria-labelledby="philosophy-title">
              <ScrollReveal animation="fade-up">
                <p className="ax-section-eyebrow">PHILOSOPHY &amp; MISSION</p>
                <h2 id="philosophy-title" className="ax-section-heading">
                  Why this platform <span>was built.</span>
                </h2>
                <p className="ax-section-subhead">
                  No empty buzzwords or superficial demos. Everything here follows four fundamental principles
                  aimed at engineering clarity and real understanding.
                </p>
              </ScrollReveal>

              <div className="ax-principles-grid">
                {principles.map(({ icon: Icon, title, description }, index) => (
                  <ScrollReveal key={title} animation="fade-up" delay={index * 60 + 60}>
                    <div className="ax-principle-card">
                      <div className="ax-principle-icon-box" aria-hidden="true">
                        <Icon size={20} />
                      </div>
                      <h3 className="ax-principle-title">{title}</h3>
                      <p className="ax-principle-desc">{description}</p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </section>

            {/* ── 4. EXPLORE THE PLATFORM BENTO ── */}
            <section className="ax-explore-section" aria-labelledby="explore-title">
              <ScrollReveal animation="fade-up">
                <p className="ax-section-eyebrow">EXPLORE THE PLATFORM</p>
                <h2 id="explore-title" className="ax-section-heading">
                  Pick where you want <span>to start.</span>
                </h2>
                <p className="ax-section-subhead">
                  Every section of the platform is designed to connect code, conceptual understanding, and practical execution.
                </p>
              </ScrollReveal>

              <div className="ax-explore-grid">
                {platformLinks.map(({ href, title, desc, icon: Icon, badge }, index) => (
                  <ScrollReveal key={href} animation="fade-up" delay={index * 60 + 80}>
                    <Link href={href} className="ax-explore-card">
                      <div className="ax-explore-top">
                        <div className="ax-explore-icon" aria-hidden="true">
                          <Icon size={18} />
                        </div>
                        <span className="ax-explore-badge">{badge}</span>
                      </div>
                      <div className="ax-explore-bottom">
                        <div className="ax-explore-title-row">
                          <h3 className="ax-explore-title">{title}</h3>
                          <ArrowUpRight size={16} className="ax-explore-arrow" aria-hidden="true" />
                        </div>
                        <p className="ax-explore-desc">{desc}</p>
                      </div>
                    </Link>
                  </ScrollReveal>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
    </>
  );
}
