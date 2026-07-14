import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { auth } from "@/lib/auth";

export const metadata = { title: "Booking received · DevProjects" };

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
      <main style={{ padding: "80px 0", minHeight: "60vh" }}>
        <div className="container container--narrow" style={{ textAlign: "center" }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(56,189,248,0.1)", color: "var(--accent)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 20px" }}>📬</div>
          <h1 style={{ fontFamily: "var(--display)", fontSize: "2rem", fontWeight: 600, letterSpacing: "-0.025em", marginBottom: "12px" }}>
            Booking request sent!
          </h1>
          <p style={{ color: "var(--text-soft)", fontSize: "16px", lineHeight: 1.55, maxWidth: 480, margin: "0 auto 20px" }}>
            Your booking request has been received. I&apos;ll review the slot availability and confirm within <strong>24 hours</strong>. You&apos;ll get an email the moment it&apos;s confirmed.
          </p>
          <p style={{ color: "var(--text-mute)", fontSize: "13.5px", marginBottom: "32px" }}>
            Track the status anytime from your dashboard.
          </p>
          <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/dashboard" className="btn-primary">Go to dashboard →</Link>
            <Link href="/" className="btn-secondary">Back to home</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
