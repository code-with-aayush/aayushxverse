import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ScrollReveal } from "@/components/ScrollReveal";
import { CustomBuildForm } from "./CustomBuildForm";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Request a Custom BTech Project - Built to Your Specs",
  description:
    "Need a custom BTech final year project? Tell us your idea and we'll build it with clean code, documentation, and viva support. Starting ₹2,499.",
  alternates: { canonical: "https://aayushxverse.in/custom-build" },
  openGraph: {
    title: "Custom BTech Final Year Project - Your Idea, Built for You",
    description: "Get a tailored college project built from scratch with modern tech, deployment, and full viva support.",
    url: "https://aayushxverse.in/custom-build",
    siteName: "Aayushxverse",
    locale: "en_IN",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Custom BTech Project" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Custom BTech Project - Built to Your Specs",
    description: "Your idea, built with clean code and viva support. Starting ₹2,499.",
    images: ["/og-image.png"],
  },
};

export default async function CustomBuildPage() {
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
      <main style={{ padding: "100px 0 96px" }}>
        <div className="container container--narrow">
          <ScrollReveal animation="fade-up">
            <p className="eyebrow" style={{ marginBottom: "8px" }}>Custom Build</p>
            <h1 style={{ fontFamily: "var(--display)", fontSize: "2rem", fontWeight: 600, letterSpacing: "-0.025em", marginBottom: "8px" }}>
              Request a Custom Build
            </h1>
            <p style={{ color: "var(--text-soft)", fontSize: "15.5px", marginBottom: "32px" }}>
              Fill out the details below to request a tailored project built specifically to your college Viva and layout specs.
            </p>

            <CustomBuildForm />
          </ScrollReveal>
        </div>
      </main>
      <Footer />
    </>
  );
}
