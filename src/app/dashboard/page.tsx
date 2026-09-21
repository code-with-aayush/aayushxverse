import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { bookings, projects, bookingDeliveryItems } from "@/db/schema";
import { eq, desc, inArray } from "drizzle-orm";
import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CancelButton } from "./CancelButton";
import { DeliveryCard, type DeliveryCardItem } from "./DeliveryCard";
import { InstantDeliveryModal } from "./InstantDeliveryModal";

export const metadata: Metadata = {
  title: "Dashboard | Aayushxverse",
  robots: { index: false, follow: false },
};

const STATUS_LABELS: Record<string, string> = {
  confirmation_pending: "Request Received",
  pending: "Booked",
  building: "Building",
  demo_ready: "Demo ready",
  awaiting_payment: "Awaiting payment",
  paid: "Paid",
  delivered: "Delivered",
  cancelled: "Cancelled",
  awaiting_security_payment: "Pending Security Deposit",
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/dashboard");

  const rows = await db
    .select({
      booking: bookings,
      project: projects,
    })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .where(eq(bookings.userId, session.user.id))
    .orderBy(desc(bookings.createdAt));

  const bookingIds = rows.map(({ booking }) => booking.id);
  const deliveryItems = bookingIds.length
    ? await db.select().from(bookingDeliveryItems)
      .where(inArray(bookingDeliveryItems.bookingId, bookingIds))
      .orderBy(bookingDeliveryItems.sortOrder)
    : [];
  const deliveryItemsByBooking: Record<string, DeliveryCardItem[]> = {};
  for (const item of deliveryItems) {
    (deliveryItemsByBooking[item.bookingId] ??= []).push(item);
  }

  for (const row of rows) {
    if (row.booking.status === "paid" && deliveryItemsByBooking[row.booking.id]?.length) {
      row.booking.status = "delivered";
      void db.update(bookings).set({ status: "delivered" }).where(eq(bookings.id, row.booking.id));
    }
  }
  return (
    <>
      <Header user={{ name: session.user.name, email: session.user.email, image: session.user.image, role: (session.user as { role?: "user" | "admin" }).role || "user" }} />
      <main style={{ padding: "64px 0 96px" }}>
        <Suspense fallback={null}>
          <InstantDeliveryModal />
        </Suspense>
        <div className="container">
          <p className="eyebrow" style={{ marginBottom: "8px" }}>Your dashboard</p>
          <h1 style={{ fontFamily: "var(--display)", fontSize: "2rem", fontWeight: 600, letterSpacing: "-0.025em", marginBottom: "8px" }}>
            Hi {session.user.name?.split(" ")[0] ?? "there"}
          </h1>
          <p style={{ color: "var(--text-soft)", fontSize: "15.5px", marginBottom: "40px" }}>
            Track your bookings, watch your builds, and pay when the demo is ready.
          </p>

          {rows.length === 0 ? (
            <div className="form-card" style={{ textAlign: "center", marginTop: 0 }}>
              <h2 style={{ fontFamily: "var(--display)", fontSize: "1.2rem", fontWeight: 600, marginBottom: "8px" }}>No bookings yet</h2>
              <p style={{ color: "var(--text-soft)", fontSize: "14.5px", marginBottom: "20px" }}>
                Pick a project to get started. No advance payment - just a slot.
              </p>
              <Link href="/" className="btn-primary btn-primary--accent" style={{ marginTop: 0 }}>Browse projects →</Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {rows.map(({ booking, project }) => {
                const rupees = booking.totalAmount ? Math.round(booking.totalAmount / 100) : null;
                const showCancel =
                  booking.status === "pending" ||
                  booking.status === "building" ||
                  booking.status === "awaiting_security_payment";


                const isDelivered = booking.status === "delivered" || (booking.status === "paid" && Boolean(deliveryItemsByBooking[booking.id]?.length));
                const effectiveStatus = isDelivered ? "delivered" : booking.status;

                return (
                  <div key={booking.id} style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: "12px", padding: "20px 24px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", flexWrap: "wrap" }}>
                      <div>
                        <div style={{ fontFamily: "var(--display)", fontSize: "1.05rem", fontWeight: 600, marginBottom: "4px" }}>{project.name}</div>
                        <div style={{ fontSize: "13px", color: "var(--text-soft)" }}>
                          Booked {booking.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          {rupees ? ` · ₹${rupees.toLocaleString("en-IN")}` : ""}
                          {booking.bookingType === "security" && " (Security Booking)"}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        {showCancel && <CancelButton bookingId={booking.id} />}
                        <span className={`status-pill status-${effectiveStatus}`}>{STATUS_LABELS[effectiveStatus] ?? effectiveStatus}</span>
                      </div>
                    </div>

                    {booking.status === "confirmation_pending" && (
                      <div className="alert alert-info" style={{ marginTop: "16px", marginBottom: 0 }}>
                        <strong>📬 Booking request received!</strong> Your request is being reviewed. You&apos;ll receive a confirmation email once your slot is confirmed (usually within 24 hours).
                      </div>
                    )}

                    {booking.status === "awaiting_security_payment" && (
                      <div className="alert alert-info" style={{ marginTop: "16px", marginBottom: 0 }}>
                        <strong>Security deposit pending.</strong> Pay ₹{booking.securityAmount ? Math.round(booking.securityAmount / 100) : 99} to activate this booking{booking.bookingType === "security" ? " and unlock your 15% discount" : ""}.
                        <div style={{ marginTop: "10px" }}>
                          <Link href={`/book/${project.slug}/pay-security?bookingId=${booking.id}`} className="btn-primary btn-primary--accent" style={{ marginTop: 0 }}>Pay ₹{booking.securityAmount ? Math.round(booking.securityAmount / 100) : 99} now</Link>
                        </div>
                      </div>
                    )}

                    {(booking.status === "demo_ready" || booking.status === "awaiting_payment") && booking.demoUrl && (
                      <div className="alert alert-success" style={{ marginTop: "16px", marginBottom: 0 }}>
                        <strong>Your demo is ready.</strong> Open the link to review it, then come back here to pay.
                        <div style={{ marginTop: "10px" }}>
                          <a href={booking.demoUrl} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ marginTop: 0, marginRight: "8px" }}>View demo →</a>
                          <Link href={`/book/${project.slug}/pay`} className="btn-primary btn-primary--accent" style={{ marginTop: 0 }}>Pay ₹{Math.round(Math.max(0, (booking.totalAmount || 0) - (booking.securityAmount || 0)) / 100).toLocaleString("en-IN")}</Link>
                        </div>
                      </div>
                    )}

                    {(booking.status === "delivered" || booking.status === "paid") && (
                      deliveryItemsByBooking[booking.id]?.length ? (
                        <DeliveryCard items={deliveryItemsByBooking[booking.id] ?? []} />
                      ) : (
                        <div className="alert alert-success" style={{ marginTop: "16px", marginBottom: 0 }}>
                          Payment received. Your deliverables will be available here shortly.
                        </div>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
