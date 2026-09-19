import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getHeaderUser } from "@/lib/header-user";

export const metadata: Metadata = {
  title: "Page Not Found | Aayushxverse",
  description: "The page you were looking for doesn't exist.",
  robots: { index: false, follow: false },
};

export default async function NotFound() {
  const user = await getHeaderUser();

  return (
    <>
      <Header user={user} />
      <main
        id="main-content"
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "clamp(80px, 12vw, 140px) 24px",
          background: "var(--surface)",
        }}
      >
        <div className="container container--narrow" style={{ textAlign: "center" }}>
          <p className="ax-kicker" style={{ justifyContent: "center" }}>
            404 · NOT FOUND
          </p>
          <h1
            style={{
              fontFamily: "var(--display)",
              fontSize: "clamp(2.4rem, 5vw, 3.8rem)",
              fontWeight: 650,
              letterSpacing: "-0.04em",
              lineHeight: 1.05,
              margin: "16px 0",
              color: "var(--text)",
            }}
          >
            That page doesn&apos;t <span>exist.</span>
          </h1>
          <p
            style={{
              color: "var(--text-soft)",
              fontSize: "16.5px",
              lineHeight: 1.7,
              maxWidth: "520px",
              margin: "0 auto 36px",
            }}
          >
            The link you followed may be broken or the content has moved. Explore our practical projects, learning resources, and free study notes.
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/resources" className="ax-button ax-button--primary">
              Explore resources <ArrowRight size={16} />
            </Link>
            <Link href="/projects" className="ax-button ax-button--secondary">
              Browse projects
            </Link>
            <Link href="/" className="ax-button ax-button--secondary">
              Back to home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
