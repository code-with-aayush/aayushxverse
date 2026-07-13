import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CustomBuildForm } from "./CustomBuildForm";
import { auth } from "@/lib/auth";

export const metadata: Metadata = { title: "Request a Custom Build · DevProjects" };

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
      <main style={{ padding: "64px 0 96px" }}>
        <div className="container container--narrow">
          <p className="eyebrow" style={{ marginBottom: "8px" }}>Custom Build</p>
          <h1 style={{ fontFamily: "var(--display)", fontSize: "2rem", fontWeight: 600, letterSpacing: "-0.025em", marginBottom: "8px" }}>
            Request a Custom Build
          </h1>
          <p style={{ color: "var(--text-soft)", fontSize: "15.5px", marginBottom: "32px" }}>
            Fill out the details below to request a tailored project built specifically to your college Viva and layout specs.
          </p>

          <CustomBuildForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
