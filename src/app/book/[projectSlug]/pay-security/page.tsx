import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { bookings, projects } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { isRazorpayConfigured } from "@/lib/razorpay";
import { PaySecurityButton } from "./PaySecurityButton";
import { env } from "@/lib/env";
import Script from "next/script";

export const metadata: Metadata = {
  title: "Pay Security Deposit | Aayushxverse",
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ projectSlug: string }>;
  searchParams: Promise<{ bookingId?: string }>;
};

export default async function PaySecurityPage({ params, searchParams }: Props) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const { projectSlug } = await params;
  const bookingId = (await searchParams).bookingId;
  await headers();

  if (!bookingId) {
    redirect("/dashboard");
  }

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
        eq(bookings.id, bookingId),
        eq(bookings.userId, session.user.id),
        eq(projects.slug, projectSlug)
      )
    )
    .limit(1);

  if (!row) {
    redirect("/dashboard");
  }

  const { booking, project } = row;

  if (booking.status !== "awaiting_security_payment" || booking.securityPaid) {
    redirect("/dashboard");
  }

  const configured = isRazorpayConfigured();

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <Header user={user} />
      <main style={{ padding: "64px 0 96px" }}>
        <div className="container container--narrow">
          <p className="eyebrow" style={{ marginBottom: "8px" }}>Upfront Deposit</p>
          <h1 style={{ fontFamily: "var(--display)", fontSize: "2rem", fontWeight: 600, letterSpacing: "-0.025em", marginBottom: "8px" }}>
            {project.name}
          </h1>
          <p style={{ color: "var(--text-soft)", fontSize: "15.5px", marginBottom: "32px", lineHeight: 1.6 }}>
            {booking.bookingType === "security" ? (
              <>Pay the **₹{booking.securityAmount / 100} security deposit** to confirm your slot, start the build, and lock in your **15% discount**.</>
            ) : (
              <>Pay the **₹{booking.securityAmount / 100} booking charge** to confirm your slot and start the build.</>
            )}
            <br />
            <span style={{ fontSize: "13px", color: "var(--text-mute)", display: "block", marginTop: "8px" }}>
              🛡️ **Refund Guarantee:** This upfront charge is non-refundable if you cancel. If we fail to deliver the project, it will be fully refunded to your UPI ID (**{booking.upiId}**).
            </span>
          </p>

          {!configured ? (
            <div className="alert alert-error">
              Payment is not configured on this site. Please contact the admin.
            </div>
          ) : (
            <div className="form-card" style={{ marginTop: 0, textAlign: "center" }}>
              <div style={{ marginBottom: "20px" }}>
                <span style={{ fontSize: "13px", color: "var(--text-soft)", display: "block" }}>Amount Due Now</span>
                <span style={{ fontSize: "2.2rem", fontWeight: 700, color: "var(--accent)" }}>₹{booking.securityAmount / 100}</span>
              </div>
              <PaySecurityButton
                bookingId={booking.id}
                securityOrderId={booking.securityRazorpayOrderId!}
                razorpayKeyId={env.NEXT_PUBLIC_RAZORPAY_KEY_ID}
                amountPaise={booking.securityAmount!}
              />
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
