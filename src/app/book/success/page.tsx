import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Booking Received | Aayushxverse",
  robots: { index: false, follow: false },
};

export default async function BookingSuccess() {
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
      <Header user={user} />
      <main style={{ padding: "96px 0", minHeight: "65vh" }}>
        <div className="container container--narrow" style={{ textAlign: "center" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "var(--accent-bg)",
              border: "1px solid var(--line)",
              color: "var(--accent)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              margin: "0 auto 24px",
            }}
          >
            📬
          </div>
          <h1
            style={{
              fontFamily: "var(--display)",
              fontSize: "clamp(2rem, 4.5vw, 2.75rem)",
              fontWeight: 650,
              letterSpacing: "-0.035em",
              color: "var(--text)",
              marginBottom: "14px",
            }}
          >
            Booking request sent!
          </h1>
          <p
            style={{
              color: "var(--text-soft)",
              fontSize: "16px",
              lineHeight: 1.7,
              maxWidth: 500,
              margin: "0 auto 20px",
            }}
          >
            Your booking request has been received. I&apos;ll review the slot availability and confirm within <strong>24 hours</strong>. You&apos;ll get an email the moment it&apos;s confirmed.
          </p>
          <p
            style={{
              color: "var(--text-mute)",
              fontFamily: "var(--mono)",
              fontSize: "12px",
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              marginBottom: "36px",
            }}
          >
            Track the status anytime from your dashboard
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/dashboard" className="ax-button ax-button--primary">
              Go to dashboard →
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
