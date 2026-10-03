import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { SupportActions } from "@/components/SupportActions";
import { Analytics } from "@vercel/analytics/react";
import { serializeJsonLd } from "@/lib/jsonld";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-display" });
const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });
const SITE_URL = "https://aayushxverse.in";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Aayushxverse — BTech Projects, Free Notes & Developer Resources", template: "%s | Aayushxverse" },
  description: "Verified BTech final year and mini projects with source code, viva Q&A, and project report. Free notes, guides, and developer resources for students.",
  keywords: ["BTech final year project with source code", "btech mini project source code", "final year project viva questions", "free btech notes", "CSE project with documentation", "Aayushxverse", "viva preparation"],
  authors: [{ name: "Aayush", url: SITE_URL }],
  creator: "Aayush",
  openGraph: { type: "website", locale: "en_IN", url: SITE_URL, siteName: "Aayushxverse", images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Aayushxverse - learn, build and ship better technology" }] },
  twitter: { card: "summary_large_image", images: ["/og-image.png"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
  other: {
    "geo.region": "IN-DL",
    "geo.placename": "New Delhi, India",
    "geo.position": "28.6139;77.2090",
    "ICBM": "28.6139, 77.2090",
  },
};

function JsonLd() {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Aayush",
    alternateName: "Aayushxverse",
    url: SITE_URL,
    image: `${SITE_URL}/aayush.png`,
    sameAs: ["https://instagram.com/aayushxverse", "https://github.com/code-with-aayush"],
    description: "Tech creator sharing practical projects, learning resources, notes, and tools.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "New Delhi",
      addressRegion: "Delhi",
      addressCountry: "IN",
    },
  };
  const siteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Aayushxverse",
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/projects?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Aayushxverse",
    url: SITE_URL,
    logo: `${SITE_URL}/apple-icon.png`,
    description: "Practical projects, developer resources, free notes, and tools for students and aspiring developers.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "New Delhi",
      addressRegion: "Delhi",
      addressCountry: "IN",
    },
    areaServed: "IN",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(personSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(orgSchema) }} />
    </>
  );
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth" className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`} suppressHydrationWarning>
    <head>
      <script dangerouslySetInnerHTML={{ __html: `(() => { try { const saved = localStorage.getItem('aayushxverse-theme'); const theme = saved === 'light' || saved === 'dark' ? saved : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.classList.add(theme); } catch { document.documentElement.classList.add('dark'); } })();` }} />
      <JsonLd />
    </head>
    <body className="min-h-full flex flex-col"><a href="#main-content" className="skip-link sr-only">Skip to main content</a>{children}<SupportActions /><Analytics /></body>
  </html>;
}
