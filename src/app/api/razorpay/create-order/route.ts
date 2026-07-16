import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { bookings, projects } from "@/db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { createRazorpayOrder, isRazorpayConfigured } from "@/lib/razorpay";

import { getClientIp, rateLimit } from "@/lib/ratelimit";

export async function POST(req: Request) {
  // 1. Validate request body size (max 10KB)
  const rawBody = await req.text().catch(() => "");
  if (rawBody.length > 10240) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  // 2. Auth check first — don't burn rate limit slots on unauthenticated requests
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 3. Rate limit check (10 requests/IP/minute — payment order creation)
  const ip = await getClientIp();
  const limitRes = await rateLimit(ip, 10, 60, "create_order");
  if (!limitRes.success) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  if (!isRazorpayConfigured()) {
    return NextResponse.json({ error: "Razorpay not configured" }, { status: 503 });
  }

  let body: { bookingId?: string } | null = null;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Bad JSON payload" }, { status: 400 });
  }

  if (!body?.bookingId) {
    return NextResponse.json({ error: "bookingId required" }, { status: 400 });
  }

  const [row] = await db
    .select({ booking: bookings, project: projects })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .where(eq(bookings.id, body.bookingId))
    .limit(1);

  if (!row) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  if (row.booking.userId !== session.user.id) {
    return NextResponse.json({ error: "Not your booking" }, { status: 403 });
  }
  if (row.booking.status !== "demo_ready" && row.booking.status !== "awaiting_payment") {
    return NextResponse.json({ error: `Cannot pay for booking in status: ${row.booking.status}` }, { status: 400 });
  }
  if (!row.booking.totalAmount || row.booking.totalAmount <= 0) {
    return NextResponse.json({ error: "Booking has no total amount" }, { status: 400 });
  }

  const finalAmountPaise = Math.max(0, row.booking.totalAmount - (row.booking.securityAmount || 0));

  let orderId = row.booking.razorpayOrderId;
  let amount = finalAmountPaise;
  let currency = "INR";

  if (!orderId) {
    const order = await createRazorpayOrder({
      amountPaise: finalAmountPaise,
      receipt: row.booking.id,
      notes: { bookingId: row.booking.id, projectSlug: row.project.slug },
    });
    orderId = order.id;
    amount = order.amount;
    currency = order.currency;

    const [updated] = await db
      .update(bookings)
      .set({ status: "awaiting_payment", razorpayOrderId: orderId })
      .where(and(eq(bookings.id, row.booking.id), isNull(bookings.razorpayOrderId)))
      .returning({ razorpayOrderId: bookings.razorpayOrderId });

    if (!updated) {
      const [latest] = await db
        .select({ razorpayOrderId: bookings.razorpayOrderId, totalAmount: bookings.totalAmount, securityAmount: bookings.securityAmount })
        .from(bookings)
        .where(eq(bookings.id, row.booking.id))
        .limit(1);
      if (latest?.razorpayOrderId) {
        orderId = latest.razorpayOrderId;
        amount = Math.max(0, (latest.totalAmount || 0) - (latest.securityAmount || 0)) || amount;
      }
    }
  } else {
    if (row.booking.status !== "awaiting_payment") {
      await db
        .update(bookings)
        .set({ status: "awaiting_payment" })
        .where(eq(bookings.id, row.booking.id));
    }
  }

  return NextResponse.json({
    orderId,
    amount,
    currency,
    bookingId: row.booking.id,
  });
}
