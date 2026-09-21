import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { projects, users, globalSettings } from "@/db/schema";
import { stripHtml } from "@/lib/security";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BookingForm } from "./BookingForm";

export const metadata: Metadata = {
  title: "Book Project | Aayushxverse",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ projectSlug: string }>; searchParams: Promise<{ err?: string }> };

export default async function BookPage({ params, searchParams }: Props) {
  const { projectSlug } = await params;
  const rawErr = (await searchParams).err;
  const err = rawErr ? stripHtml(rawErr).slice(0, 200) : undefined;

  // Auth gate first - never hit the DB for an unauthenticated visitor.
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/book/${projectSlug}`);
  }

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.slug, projectSlug))
    .limit(1);
  if (!project || project.status !== "active") notFound();

  // Pre-fill user profile fields if they exist
  const [dbUser] = await db
    .select({
      name: users.name,
      phone: users.phone,
      college: users.college,
      year: users.year,
      branch: users.branch,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  const [bookingsPausedSetting] = await db
    .select()
    .from(globalSettings)
    .where(eq(globalSettings.key, "stop_bookings"))
    .limit(1);
  const bookingsPaused = bookingsPausedSetting?.value === "true";

  return (
    <>
      <Header user={{ name: session.user.name, email: session.user.email, image: session.user.image, role: (session.user as { role?: "user" | "admin" }).role || "user" }} />
      <main style={{ padding: "64px 0 96px" }}>
        <div className="container container--narrow">
          <p className="eyebrow" style={{ marginBottom: "8px" }}>Booking · Upfront Deposit</p>
          <h1 style={{ fontFamily: "var(--display)", fontSize: "2rem", fontWeight: 600, letterSpacing: "-0.025em", marginBottom: "8px" }}>
            Book {project.name}
          </h1>
          <p style={{ color: "var(--text-soft)", fontSize: "15.5px", marginBottom: "32px", lineHeight: 1.55 }}>
            Share your details and secure your slot with an upfront deposit. Refund guaranteed if we fail to deliver.
          </p>

          {err && <div className="alert alert-error" style={{ marginBottom: "16px" }}>{err}</div>}

          {/* Project summary card */}
          <div style={{ background: "var(--card-soft)", border: "1px solid var(--line)", borderRadius: "12px", padding: "16px 20px", marginBottom: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <div style={{ fontFamily: "var(--display)", fontWeight: 600, fontSize: "15px" }}>{project.name}</div>
              <div style={{ fontSize: "13px", color: "var(--text-soft)", marginTop: "2px" }}>{project.tagline}</div>
            </div>
            <span className="price-badge">{project.price}</span>
          </div>

          <BookingForm project={project} dbUser={dbUser} defaultName={session.user.name || ""} bookingsPaused={bookingsPaused} />
        </div>
      </main>
      <Footer />
    </>
  );
}
