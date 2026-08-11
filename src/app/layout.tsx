import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono, Quattrocento_Sans } from "next/font/google";
import "./globals.css";
import { SupportActions } from "@/components/SupportActions";
import { Analytics } from "@vercel/analytics/react";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const quattrocentoSans = Quattrocento_Sans({
  variable: "--font-quattrocento",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const SITE_URL = "https://aayushxverse.in";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DevProjects — BTech Final Year Projects with Source Code & Viva Support",
    template: "%s · DevProjects",
  },
  description:
    "Buy production-grade BTech CSE final year projects with full source code, documentation, deployment, and viva support. Built with Next.js, React, TypeScript. Starting ₹999.",
  keywords: [
    "BTech final year project",
    "CSE major project",
    "final year project with source code",
    "buy BTech project",
    "college project with documentation",
    "MERN stack project",
    "Next.js project for college",
    "full stack project for BTech",
    "viva ready project",
    "engineering final year project",
  ],
  authors: [{ name: "Aayush", url: SITE_URL }],
  creator: "Aayush",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "DevProjects by Aayushxverse",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "DevProjects — BTech Final Year Projects with Source Code",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

/**
 * JSON-LD structured data (Organization + WebSite) injected on every page.
 * This helps Google understand the brand and display a sitelinks search box.
 */
function JsonLd() {
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "DevProjects",
    alternateName: "Aayushxverse",
    url: SITE_URL,
    logo: `${SITE_URL}/og-image.png`,
    sameAs: ["https://instagram.com/aayushxverse"],
    description:
      "Production-grade BTech final year projects with source code, documentation, and viva support.",
  };

  const siteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "DevProjects",
    url: SITE_URL,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }}
      />
    </>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} ${quattrocentoSans.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <JsonLd />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <SupportActions />
        <Analytics />
      </body>
    </html>
  );
}
