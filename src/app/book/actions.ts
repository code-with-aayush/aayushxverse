"use server";

import { db } from "@/db";
import { bookings, projects, users, coupons } from "@/db/schema";
import { auth } from "@/lib/auth";
import { bookingSchema } from "@/lib/validators";
import { onBookingCreated } from "@/lib/notify";
import { eq, and, ne } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createRazorpayOrder } from "@/lib/razorpay";
import { validateCouponCode } from "@/app/admin/actions";

import { getClientIp, rateLimit } from "@/lib/ratelimit";

export async function createBooking(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    redirect("/login?callbackUrl=/book");
  }

  const projectSlug = String(formData.get("projectSlug") ?? "unknown");

  // 1. Honeypot check
  const honeypot = formData.get("confirm_email");
  if (honeypot && honeypot.toString().length > 0) {
    redirect(`/book/${projectSlug}?err=Spam+detected`);
  }

  // 2. Rate limit check (5 requests/IP/hour)
  const ip = await getClientIp();
  const limitRes = await rateLimit(ip, 5, 3600, "booking");
  if (!limitRes.success) {
    redirect(`/book/${projectSlug}?err=Too+many+booking+requests.+Please+try+again+later.`);
  }

  // 3. Validation
  const parsed = bookingSchema.safeParse({
    projectId: formData.get("projectId"),
    phone: formData.get("phone"),
    college: formData.get("college"),
    year: formData.get("year"),
    branch: formData.get("branch"),
    deliveryDays: formData.get("deliveryDays"),
    bookingType: formData.get("bookingType"),
    couponCode: formData.get("couponCode"),
    notes: formData.get("notes") ?? "",
    buyerName: formData.get("buyerName"),
    supportPlan: formData.get("supportPlan"),
  });

  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message ?? "Invalid input";
    redirect(`/book/${projectSlug}?err=${encodeURIComponent(first)}`);
  }

  const data = parsed.data;

  // 4. Calculations
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, data.projectId))
    .limit(1);

  if (!project) {
    redirect(`/book/${projectSlug}?err=Project+not+found`);
  }

  // Support Package Prices (recalculated dynamically)
  const PLAN_PRICES = {
    basic: 99900,
    complete: 149900,
    complete_call: 199900,
  };
  const basePrice = PLAN_PRICES[data.supportPlan as "basic" | "complete" | "complete_call"] || 149900;

  const deliveryDays = Number(data.deliveryDays);
  const deliveryFee = deliveryDays === 2 ? 50000 : deliveryDays === 4 ? 10000 : 0;
  const subtotal = basePrice + deliveryFee;

  let discountAppliedPercent = 0;
  let discountedAfterSecurity = subtotal;

  if (data.bookingType === "security") {
    discountAppliedPercent = 15;
    const discountAmount = Math.round(subtotal * 0.15);
    discountedAfterSecurity = subtotal - discountAmount;
  }

  let couponDiscountPercent = 0;
  let couponCodeUsed = "";
  if (data.couponCode) {
    const couponVal = await validateCouponCode(data.couponCode);
    if (couponVal.ok) {
      couponDiscountPercent = couponVal.discountPercent;
      couponCodeUsed = couponVal.code;
      const couponDiscountAmount = Math.round(discountedAfterSecurity * (couponDiscountPercent / 100));
      discountedAfterSecurity = discountedAfterSecurity - couponDiscountAmount;
    } else {
      redirect(`/book/${projectSlug}?err=${encodeURIComponent(couponVal.error)}`);
    }
  }

  const finalTotal = discountedAfterSecurity;

  // 5. Update user profile
  await db
    .update(users)
    .set({
      name: data.buyerName,
      phone: data.phone,
      college: data.college,
      year: data.year,
      branch: data.branch,
    })
    .where(eq(users.id, session.user.id));

  // 6. Create booking row
  const isSecurity = data.bookingType === "security";
  const [created] = await db
    .insert(bookings)
    .values({
      userId: session.user.id,
      projectId: data.projectId,
      status: isSecurity ? "awaiting_security_payment" : "confirmation_pending",
      totalAmount: finalTotal,
      notes: data.notes || null,
      bookingType: data.bookingType,
      securityPaid: false,
      securityAmount: isSecurity ? 19900 : 0, // ₹199 in paise
      deliveryDays,
      deliveryFee,
      discountAppliedPercent,
      couponCode: couponCodeUsed || null,
      couponDiscountPercent,
      buyerName: data.buyerName,
      supportPlan: data.supportPlan,
    })
    .returning();


  let razorpayOrderId = null;

  if (isSecurity) {
    // Generate a Razorpay order for the ₹199 security deposit
    const order = await createRazorpayOrder({
      amountPaise: 19900,
      receipt: created.id,
      notes: {
        isSecurityDeposit: "true",
        bookingId: created.id,
        projectSlug: project.slug,
      },
    });

    razorpayOrderId = order.id;

    await db
      .update(bookings)
      .set({ securityRazorpayOrderId: order.id })
      .where(eq(bookings.id, created.id));
  }

  if (isSecurity && razorpayOrderId) {
    revalidatePath("/dashboard");
    revalidatePath("/admin");
    redirect(`/book/${project.slug}/pay-security?bookingId=${created.id}`);
  } else {
    // Notify admin & Sync to Google Sheets immediately for standard bookings
    await onBookingCreated({
      bookingId: created.id,
      userName: data.buyerName,
      userEmail: session.user.email,
      projectName: project.name,
      projectPrice: data.supportPlan === "basic" ? "₹999" : data.supportPlan === "complete" ? "₹1,499" : "₹1,999",
      phone: data.phone,
      college: data.college,
      year: data.year,
      branch: data.branch,
      notes: data.notes || undefined,
      createdAt: created.createdAt,
    }).catch((e) => console.error("[notify] sync failed:", e));

    revalidatePath("/dashboard");
    revalidatePath("/admin");
    redirect("/book/success");
  }
}

export async function handleBookingCancellationRecalculation(userId: string, couponCode: string | null) {
  if (!couponCode) return;

  const [coupon] = await db
    .select()
    .from(coupons)
    .where(eq(coupons.code, couponCode))
    .limit(1);

  if (!coupon) return;

  // Find remaining active bookings for this user that have the same coupon applied
  const remainingActiveWithCoupon = await db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.userId, userId),
        eq(bookings.couponCode, couponCode),
        ne(bookings.status, "cancelled")
      )
    );

  // If the remaining count drops below the minimum required projects for the coupon
  if (remainingActiveWithCoupon.length < coupon.minProjects) {
    for (const b of remainingActiveWithCoupon) {
      // If the booking is not already paid/delivered, we revoke the coupon discount
      if (
        b.paymentStatus !== "paid" &&
        b.status !== "paid" &&
        b.status !== "delivered"
      ) {
        // Revert price: originalAmount = current / (1 - discountPercent / 100)
        const newTotalAmount = Math.round(
          (b.totalAmount || 0) / (1 - b.couponDiscountPercent / 100)
        );

        await db
          .update(bookings)
          .set({
            couponCode: null,
            couponDiscountPercent: 0,
            totalAmount: newTotalAmount,
            razorpayOrderId: null, // Clear to force new order creation at checkout
          })
          .where(eq(bookings.id, b.id));
      }
    }
  }
}

export async function updateBookingStatus(formData: FormData) {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== "admin") {
    return { ok: false as const, error: "Unauthorized" };
  }
  const { updateBookingStatusSchema } = await import("@/lib/validators");
  const parsed = updateBookingStatusSchema.safeParse({
    bookingId: formData.get("bookingId"),
    status: formData.get("status"),
    demoUrl: formData.get("demoUrl") ?? "",
  });
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid input" };

  if (parsed.data.status === "paid") {
    return { ok: false as const, error: "Payments can only be confirmed through Razorpay. Use the payment flow instead." };
  }

  const [bookingBefore] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, parsed.data.bookingId))
    .limit(1);

  if (!bookingBefore) {
    return { ok: false as const, error: "Booking not found" };
  }

  const updates: Record<string, unknown> = { status: parsed.data.status };
  if (parsed.data.status === "demo_ready" && parsed.data.demoUrl) {
    updates.demoUrl = parsed.data.demoUrl;
    updates.demoSentAt = new Date();
  }

  await db.update(bookings).set(updates).where(eq(bookings.id, parsed.data.bookingId));

  if (parsed.data.status === "cancelled") {
    await handleBookingCancellationRecalculation(bookingBefore.userId, bookingBefore.couponCode);
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true as const };
}
