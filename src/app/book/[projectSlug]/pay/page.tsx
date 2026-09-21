import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { bookings, projects } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { isRazorpayConfigured } from "@/lib/razorpay";
import { PayButton } from "./PayButton";

import { env } from "@/lib/env";
import Script from "next/script";

export const metadata: Metadata = {
  title: "Complete Payment | Aayushxverse",
  robots: { index: false, follow: false },
};

export default async function PayPage({ params }: { params: Promise<{ projectSlug: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const { projectSlug } = await params;
  await headers();

  const user = {
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: (session.user as { role?: "user" | "admin" }).role || "user",
  };

  const [row] = await db
    .select({ booking: bookings, project: projects })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .where(
      and(
        eq(bookings.userId, session.user.id),
        eq(projects.slug, projectSlug)
      )
    )
    .orderBy(desc(bookings.createdAt))
    .limit(1);

  if (!row) {
    return (
      <>
        <Header user={user} />
        <main style={{ padding: "80px 0" }}>
          <div className="container container--narrow" style={{ textAlign: "center" }}>
            <h1 style={{ fontFamily: "var(--display)", fontSize: "1.6rem", fontWeight: 600 }}>No pending payment</h1>
            <p style={{ color: "var(--text-soft)", marginTop: "12px" }}>You don&apos;t have an active booking for this project.</p>
            <Link href="/dashboard" className="btn-primary" style={{ marginTop: "20px" }}>Back to dashboard</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const finalAmountPaise = Math.max(0, (row.booking.totalAmount || 0) - (row.booking.securityAmount || 0));
  const rupees = Math.round(finalAmountPaise / 100);
  const ready = row.booking.status === "demo_ready" || row.booking.status === "awaiting_payment";
  const configured = isRazorpayConfigured();


  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <Header user={user} />
      <main style={{ padding: "64px 0 96px" }}>
        <div className="container container--narrow">
          <p className="eyebrow" style={{ marginBottom: "8px" }}>Pay</p>
          <h1 style={{ fontFamily: "var(--display)", fontSize: "2rem", fontWeight: 600, letterSpacing: "-0.025em", marginBottom: "8px" }}>
            {row.project.name}
          </h1>
          <p style={{ color: "var(--text-soft)", fontSize: "15.5px", marginBottom: "32px" }}>
            Total due: <strong style={{ color: "var(--ink)" }}>₹{rupees.toLocaleString("en-IN")}</strong>
          </p>

          {!ready ? (
            <div className="alert alert-info">
              Your booking isn&apos;t ready for payment yet. You&apos;ll see the demo link on your dashboard when it&apos;s done.
            </div>
          ) : !configured ? (
            <div className="alert alert-error">
              Payment is not configured on this site. Please contact the admin.
            </div>
          ) : (
            <PayButton bookingId={row.booking.id} amountPaise={finalAmountPaise} rupees={rupees} razorpayKeyId={env.NEXT_PUBLIC_RAZORPAY_KEY_ID} />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
