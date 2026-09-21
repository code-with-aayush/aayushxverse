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
  searchParams: Promise<{ orderId?: string }>;
};

export default async function BatchPaySecurityPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const orderId = (await searchParams).orderId;
  await headers();

  if (!orderId) {
    redirect("/dashboard");
  }

  const user = {
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: (session.user as { role?: "user" | "admin" }).role || "user",
  };

  // Fetch all bookings matching the security Razorpay order id
  const rows = await db
    .select({ booking: bookings, project: projects })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .where(
      and(
        eq(bookings.securityRazorpayOrderId, orderId),
        eq(bookings.userId, session.user.id)
      )
    );

  if (rows.length === 0) {
    redirect("/dashboard");
  }

  // Ensure all fetched bookings are actually awaiting payment
  const activeUnpaid = rows.filter((r) => r.booking.status === "awaiting_security_payment" && !r.booking.securityPaid);
  if (activeUnpaid.length === 0) {
    redirect("/dashboard");
  }

  const configured = isRazorpayConfigured();
  const isSecurity = rows.some((r) => r.booking.bookingType === "security");
  const batchSecurityAmountPaise = rows.reduce((acc, r) => acc + r.booking.securityAmount, 0);
  const batchSecurityAmount = batchSecurityAmountPaise / 100;
  const upiId = rows[0]?.booking.upiId || "";

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <Header user={user} />
      <main style={{ padding: "64px 0 96px" }}>
        <div className="container container--narrow">
          <p className="eyebrow" style={{ marginBottom: "8px" }}>Upfront Deposit Checkout</p>
          <h1 style={{ fontFamily: "var(--display)", fontSize: "2rem", fontWeight: 600, letterSpacing: "-0.025em", marginBottom: "16px" }}>
            Confirm Your Slots
          </h1>
          <p style={{ color: "var(--text-soft)", fontSize: "15px", marginBottom: "32px", lineHeight: 1.6 }}>
            {isSecurity ? (
              <>Pay a single **₹{batchSecurityAmount} security deposit** to activate the following project bookings and lock in your **15% discount** on all of them.</>
            ) : (
              <>Pay a single **₹{batchSecurityAmount} booking charge** to activate the following project bookings.</>
            )}
          </p>

          <div style={{ background: "var(--card-soft)", border: "1px solid var(--line)", borderRadius: "12px", padding: "20px", marginBottom: "28px" }}>
            <h3 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "12px", color: "var(--text)" }}>Booking Summary</h3>
            <ul style={{ display: "flex", flexDirection: "column", gap: "10px", paddingLeft: 0, listStyle: "none", margin: 0 }}>
              {rows.map(({ booking, project }) => (
                <li key={booking.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "14.5px", color: "var(--text-soft)" }}>
                  <span>{project.name}</span>
                  <strong style={{ color: "var(--text)" }}>
                    ₹{booking.totalAmount ? Math.round(booking.totalAmount / 100).toLocaleString("en-IN") : "0"}
                  </strong>
                </li>
              ))}
            </ul>
            <div style={{ borderTop: "1px dashed var(--line)", margin: "14px 0" }}></div>
            <p style={{ fontSize: "12px", color: "var(--text-mute)", margin: 0, lineHeight: 1.5 }}>
              🛡️ **Refund Guarantee:** This upfront charge is non-refundable if you cancel. If we fail to deliver the projects, it will be fully refunded to your UPI ID (**{upiId}**).
            </p>
          </div>

          {!configured ? (
            <div className="alert alert-error">
              Payment is not configured on this site. Please contact the admin.
            </div>
          ) : (
            <div className="form-card" style={{ marginTop: 0, textAlign: "center" }}>
              <div style={{ marginBottom: "20px" }}>
                <span style={{ fontSize: "13px", color: "var(--text-soft)", display: "block" }}>Amount Due Now</span>
                <span style={{ fontSize: "2.2rem", fontWeight: 700, color: "var(--accent)" }}>₹{batchSecurityAmount}</span>
              </div>
              <PaySecurityButton
                securityOrderId={orderId}
                razorpayKeyId={env.NEXT_PUBLIC_RAZORPAY_KEY_ID}
                amountPaise={batchSecurityAmountPaise}
              />
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
