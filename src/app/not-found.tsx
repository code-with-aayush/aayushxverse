import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Page not found · DevProjects",
  description: "The page you were looking for doesn't exist.",
};

export default function NotFound() {
  return (
    <>
      <Header user={null} />
      <main id="main-content" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "96px 24px" }}>
        <div className="container container--narrow" style={{ textAlign: "center" }}>
          <p className="eyebrow" style={{ marginBottom: "12px" }}>404</p>
          <h1
            style={{
              fontFamily: "var(--display)",
              fontSize: "clamp(2.25rem, 5vw, 3.5rem)",
              fontWeight: 600,
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
              margin: "0 0 16px",
            }}
          >
            That page doesn&apos;t exist.
          </h1>
          <p
            style={{
              color: "var(--text-soft)",
              fontSize: "16px",
              lineHeight: 1.6,
              maxWidth: "520px",
              margin: "0 auto 32px",
            }}
          >
            The link you followed may be broken, or the project may have been moved. Head back to the catalog to keep browsing.
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/" className="btn-primary" style={{ marginTop: 0 }}>
              Back to catalog →
            </Link>
            <Link href="/#projects" className="btn-secondary" style={{ marginTop: 0 }}>
              Browse projects
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
