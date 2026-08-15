import { NextResponse } from "next/server";
import { db } from "@/db";
import { bookingDeliveryItems, bookings, projects, users } from "@/db/schema";
import { and, eq, ne } from "drizzle-orm";
import { verifyPaymentSignature, fetchRazorpayOrder } from "@/lib/razorpay";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { sendPaymentReceiptEmail, sendDeliveryEmail } from "@/lib/email";
import { getClientIp, rateLimit } from "@/lib/ratelimit";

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
  const limitRes = await rateLimit(ip, 30, 60, "verify_payment");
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

  const [row] = await db
    .select({ booking: bookings, project: projects, user: users })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .where(eq(bookings.id, body.bookingId))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  if (row.booking.userId !== session.user.id) {
    return NextResponse.json({ error: "Not your booking" }, { status: 403 });
  }

  if (body.razorpayOrderId !== row.booking.razorpayOrderId) {
    return NextResponse.json({ error: "Order ID mismatch" }, { status: 400 });
  }

  if (
    row.booking.paymentStatus === "paid" ||
    row.booking.status === "delivered" ||
    row.booking.status === "paid"
  ) {
    const deliveryItems = await db
      .select({ id: bookingDeliveryItems.id })
      .from(bookingDeliveryItems)
      .where(eq(bookingDeliveryItems.bookingId, row.booking.id));

    if (row.booking.status !== "delivered" && deliveryItems.length > 0) {
      await db
        .update(bookings)
        .set({ status: "delivered" })
        .where(eq(bookings.id, row.booking.id));
    }

    return NextResponse.json({
      ok: true,
      alreadyProcessed: true,
      delivered: true,
      bookingId: row.booking.id,
    });
  }

  if (row.booking.status !== "demo_ready" && row.booking.status !== "awaiting_payment") {
    return NextResponse.json({ error: `Cannot pay for booking in status: ${row.booking.status}` }, { status: 400 });
  }

  const rzpOrder = await fetchRazorpayOrder(body.razorpayOrderId);
  if (!rzpOrder) {
    return NextResponse.json({ error: "Could not verify payment amount" }, { status: 502 });
  }

  const finalAmountPaise = Math.max(0, (row.booking.totalAmount || 0) - (row.booking.securityAmount || 0));
  if (rzpOrder.amount !== finalAmountPaise) {
    return NextResponse.json({ error: "Payment amount mismatch" }, { status: 400 });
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
      razorpayPaymentId: body.razorpayPaymentId,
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
      razorpayPaymentId: body.razorpayPaymentId,
    }).catch((e) => console.error("[email] receipt failed:", e));
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin");

  return NextResponse.json({
    ok: true,
    delivered: targetStatus === "delivered",
    bookingId: row.booking.id,
  });
}
