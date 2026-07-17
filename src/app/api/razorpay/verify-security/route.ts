import { NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, projects, users, type Booking, type Project, type User } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { fetchRazorpayOrder, verifyPaymentSignature } from "@/lib/razorpay";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { onBookingCreated } from "@/lib/notify";
import { getClientIp, rateLimit } from "@/lib/ratelimit";
import { incrementCouponUsageForBookings } from "@/lib/coupon";

type BatchRow = {
  booking: Booking;
  project: Project;
  user: User;
};

export async function POST(req: Request) {
  const rawBody = await req.text().catch(() => "");
  if (rawBody.length > 10240) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  // Auth check before rate limiting to avoid burning limit slots on unauthenticated requests
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = await getClientIp();
  const limitRes = await rateLimit(ip, 30, 60, "verify_security");
  if (!limitRes.success) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  let body: {
    bookingId?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
  } | null = null;

  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Bad JSON payload" }, { status: 400 });
  }

  if (
    !body?.bookingId ||
    !body?.razorpayOrderId ||
    !body?.razorpayPaymentId ||
    !body?.razorpaySignature
  ) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const isValid = verifyPaymentSignature(
    body.razorpayOrderId,
    body.razorpayPaymentId,
    body.razorpaySignature
  );

  if (!isValid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const isBatch = body.bookingId === "placeholder";
  let batchRows: BatchRow[] = [];

  if (isBatch) {
    batchRows = await db
      .select({ booking: bookings, project: projects, user: users })
      .from(bookings)
      .innerJoin(projects, eq(bookings.projectId, projects.id))
      .innerJoin(users, eq(bookings.userId, users.id))
      .where(
        and(
          eq(bookings.securityRazorpayOrderId, body.razorpayOrderId),
          eq(bookings.userId, session.user.id)
        )
      );
  } else {
    const row = await db
      .select({ booking: bookings, project: projects, user: users })
      .from(bookings)
      .innerJoin(projects, eq(bookings.projectId, projects.id))
      .innerJoin(users, eq(bookings.userId, users.id))
      .where(
        and(
          eq(bookings.id, body.bookingId),
          eq(bookings.userId, session.user.id)
        )
      )
      .limit(1)
      .then((res) => res[0]);

    if (row) batchRows = [row];
  }

  if (batchRows.length === 0) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const firstRow = batchRows[0];
  if (body.razorpayOrderId !== firstRow.booking.securityRazorpayOrderId) {
    return NextResponse.json({ error: "Order ID mismatch" }, { status: 400 });
  }

  const rzpOrder = await fetchRazorpayOrder(body.razorpayOrderId);
  if (!rzpOrder) {
    return NextResponse.json({ error: "Could not verify security payment amount" }, { status: 502 });
  }

  const expectedAmount = Math.max(...batchRows.map((r) => r.booking.securityAmount || 0));
  if (rzpOrder.amount !== expectedAmount) {
    return NextResponse.json({ error: "Security payment amount mismatch" }, { status: 400 });
  }

  // Check if already processed
  const unpaid = batchRows.filter((r) => r.booking.status === "awaiting_security_payment" && !r.booking.securityPaid);
  if (unpaid.length === 0) {
    return NextResponse.json({ ok: true });
  }

  // Update bookings to mark security payment paid and status as confirmation_pending (awaiting admin approval)
  const updatedBookings = await db
    .update(bookings)
    .set({
      status: "confirmation_pending",
      securityPaid: true,
      securityRazorpayPaymentId: body.razorpayPaymentId,
    })
    .where(
      and(
        eq(bookings.securityRazorpayOrderId, body.razorpayOrderId),
        eq(bookings.userId, session.user.id),
        eq(bookings.securityPaid, false)
      )
    )
    .returning({ id: bookings.id });


  if (updatedBookings.length === 0) {
    return NextResponse.json({ ok: true, alreadyProcessed: true });
  }

  // Trigger outbound notifications for each booking in the batch
  for (const r of batchRows) {
    await onBookingCreated({
      bookingId: r.booking.id,
      userName: r.booking.buyerName ?? r.user.name,
      userEmail: r.user.email ?? session.user.email ?? "",
      projectName: r.project.name,
      projectPrice: r.project.price,
      phone: r.user.phone ?? "",
      college: r.user.college ?? "",
      year: r.user.year ?? "",
      branch: r.user.branch ?? "",
      notes: r.booking.notes || undefined,
      createdAt: r.booking.createdAt,
    }).catch((e) => console.error("[notify] booking sync after security pay failed:", e));
  }

  // Increment coupon usage count once per distinct coupon code in this batch
  const confirmedBookings = batchRows.filter((r) =>
    updatedBookings.some((u) => u.id === r.booking.id)
  );
  await incrementCouponUsageForBookings(
    confirmedBookings.map((r) => ({ couponCode: r.booking.couponCode }))
  ).catch((e) => console.error("[coupon] failed to increment usage:", e));

  revalidatePath("/dashboard");
  revalidatePath("/admin");

  return NextResponse.json({ ok: true });
}
