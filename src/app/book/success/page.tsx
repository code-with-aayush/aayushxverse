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
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#ECFDF5", color: "#047857", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 20px" }}>✓</div>
          <h1 style={{ fontFamily: "var(--display)", fontSize: "2rem", fontWeight: 600, letterSpacing: "-0.025em", marginBottom: "12px" }}>
            Booking received
          </h1>
          <p style={{ color: "var(--text-soft)", fontSize: "16px", lineHeight: 1.55, maxWidth: 460, margin: "0 auto 28px" }}>
            I&apos;ve got your project slot. I&apos;ll start the build and text you on WhatsApp when the demo is ready — usually within a few days.
          </p>
          <p style={{ color: "var(--text-mute)", fontSize: "13.5px", marginBottom: "32px" }}>
            You can track the build status from your dashboard.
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
