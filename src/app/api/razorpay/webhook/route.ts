import { NextResponse } from "next/server";
import { db } from "@/db";
import { bookingDeliveryItems, bookings, projects, users } from "@/db/schema";
import { and, eq, ne, or } from "drizzle-orm";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { revalidatePath } from "next/cache";
import { sendPaymentReceiptEmail, sendDeliveryEmail } from "@/lib/email";
import { onBookingCreated } from "@/lib/notify";
import { incrementCouponUsageForBookings } from "@/lib/coupon";

type WebhookEvent = {
  entity: string;
  account_id: string;
  event: string;
  contains: string[];
  payload: {
    payment?: {
      entity: {
        id: string;
        order_id: string;
        amount: number;
        status: string;
        notes?: Record<string, string>;
        email?: string;
        contact?: string;
      };
    };
  };
};

export async function POST(req: Request) {
  // Reject before reading the body so a malicious client can't OOM us with a huge payload.
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = parseInt(contentLengthHeader, 10);
    if (!Number.isFinite(contentLength) || contentLength > 10240) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }
  }

  const raw = await req.text();
  if (raw.length > 10240) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  const sig = req.headers.get("x-razorpay-signature");
  if (!verifyWebhookSignature(raw, sig)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: WebhookEvent;
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }

  if (event.event !== "payment.captured") {
    return NextResponse.json({ ok: true, ignored: event.event });
  }

  const payment = event.payload.payment?.entity;
  if (!payment?.order_id) {
    return NextResponse.json({ error: "Missing payment entity" }, { status: 400 });
  }

  const [row] = await db
    .select({ booking: bookings, project: projects, user: users })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .where(
      or(
        eq(bookings.razorpayOrderId, payment.order_id),
        eq(bookings.securityRazorpayOrderId, payment.order_id)
      )
    )
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Booking not found for order" }, { status: 404 });
  }

  const isSecurity = row.booking.securityRazorpayOrderId === payment.order_id;
  const expectedAmount = isSecurity 
    ? row.booking.securityAmount 
    : Math.max(0, (row.booking.totalAmount || 0) - (row.booking.securityAmount || 0));
  
  if (payment.amount !== expectedAmount) {
    return NextResponse.json({ error: "Payment amount mismatch" }, { status: 400 });
  }

  if (isSecurity) {
    if (row.booking.securityPaid) {
      return NextResponse.json({ ok: true, alreadyProcessed: true });
    }

    // Update all bookings sharing the same security order ID
    const updatedBookings = await db
      .update(bookings)
      .set({
        status: "confirmation_pending",
        securityPaid: true,
        securityRazorpayPaymentId: payment.id,
      })
      .where(
        and(
          eq(bookings.securityRazorpayOrderId, payment.order_id),
          eq(bookings.securityPaid, false)
        )
      )
      .returning({ id: bookings.id });

    if (updatedBookings.length === 0) {
      return NextResponse.json({ ok: true, alreadyProcessed: true });
    }

    // Fetch all updated bookings in this batch to trigger notifications
    const batchRows = await db
      .select({ booking: bookings, project: projects, user: users })
      .from(bookings)
      .innerJoin(projects, eq(bookings.projectId, projects.id))
      .innerJoin(users, eq(bookings.userId, users.id))
      .where(eq(bookings.securityRazorpayOrderId, payment.order_id));

    for (const r of batchRows) {
      await onBookingCreated({
        bookingId: r.booking.id,
        userName: r.booking.buyerName ?? r.user.name,
        userEmail: r.user.email ?? "",
        projectName: r.project.name,
        projectPrice: r.project.price,
        phone: r.user.phone ?? "",
        college: r.user.college ?? "",
        year: r.user.year ?? "",
        branch: r.user.branch ?? "",
        notes: r.booking.notes || undefined,
        createdAt: r.booking.createdAt,
      }).catch((e) => console.error("[notify] webhook batch security sync failed:", e));
    }

    // Increment coupon usage count once per distinct coupon code in this batch
    await incrementCouponUsageForBookings(
      batchRows.map((r) => ({ couponCode: r.booking.couponCode }))
    ).catch((e) => console.error("[coupon] webhook: failed to increment usage:", e));

    revalidatePath("/dashboard");
    revalidatePath("/admin");
    return NextResponse.json({ ok: true });
  }

  if (row.booking.paymentStatus === "paid") {
    return NextResponse.json({ ok: true, alreadyProcessed: true });
  }

  if (row.booking.status === "cancelled") {
    return NextResponse.json({ error: "Booking is cancelled" }, { status: 400 });
  }

  const deliveryItems = await db
    .select({ id: bookingDeliveryItems.id })
    .from(bookingDeliveryItems)
    .where(eq(bookingDeliveryItems.bookingId, row.booking.id));

  const targetStatus = deliveryItems.length > 0 ? "delivered" : "paid";

  const [updated] = await db
    .update(bookings)
    .set({
      status: targetStatus,
      paymentStatus: "paid",
      razorpayPaymentId: payment.id,
      demoApprovedAt: new Date(),
    })
    .where(
      and(
        eq(bookings.id, row.booking.id),
        ne(bookings.paymentStatus, "paid"),
        ne(bookings.status, "cancelled")
      )
    )
    .returning({ id: bookings.id });

  if (!updated) {
    return NextResponse.json({ ok: true, alreadyProcessed: true });
  }

  if (targetStatus === "delivered") {
    sendDeliveryEmail({
      userName: row.user.name,
      userEmail: row.user.email ?? "",
      projectName: row.project.name,
    }).catch((e) => console.error("[email] instant delivery email failed:", e));
  } else {
    sendPaymentReceiptEmail({
      bookingId: row.booking.id,
      razorpayPaymentId: payment.id,
    }).catch((e) => console.error("[email] receipt failed:", e));
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin");
  return NextResponse.json({ ok: true });
}
