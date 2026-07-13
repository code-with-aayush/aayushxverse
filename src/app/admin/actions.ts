"use server";

import { db } from "@/db";
import { bookings, projects, users, reviews, contactDms, coupons } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq, desc, and, or } from "drizzle-orm";
import { updateBookingStatus } from "@/app/book/actions";
import { sendDemoReadyEmail } from "@/lib/email";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "admin") {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function getAllBookings() {
  await requireAdmin();
  return db
    .select({ booking: bookings, project: projects, user: users })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .orderBy(desc(bookings.createdAt));
}

export async function markDemoReady(formData: FormData) {
  await requireAdmin();
  const bookingId = String(formData.get("bookingId") ?? "");
  const demoUrl = String(formData.get("demoUrl") ?? "");
  const { z } = await import("zod");
  const urlSchema = z.string().url("Invalid demo URL").refine((val) => val.startsWith("https://"), {
    message: "Demo URL must start with https://",
  });
  const urlParsed = urlSchema.safeParse(demoUrl);
  if (!urlParsed.success) {
    return { ok: false as const, error: urlParsed.error.issues[0].message };
  }

  const [row] = await db
    .select({ booking: bookings, project: projects, user: users })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!row) return { ok: false as const, error: "Booking not found" };

  await db
    .update(bookings)
    .set({ status: "demo_ready", demoUrl, demoSentAt: new Date() })
    .where(eq(bookings.id, bookingId));

  sendDemoReadyEmail({
    userName: row.user.name ?? row.user.email ?? "",
    userEmail: row.user.email ?? "",
    projectName: row.project.name,
    demoUrl,
    totalAmountPaise: row.booking.totalAmount ?? 0,
  }).catch((e) => console.error("[email] demo-ready failed:", e));

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true as const };
}

export async function setStatus(formData: FormData) {
  await requireAdmin();
  const result = await updateBookingStatus(formData);
  return result;
}

export async function toggleReviewApproval(reviewId: string) {
  await requireAdmin();
  const [review] = await db.select().from(reviews).where(eq(reviews.id, reviewId)).limit(1);
  if (!review) return { ok: false as const, error: "Review not found" };

  await db
    .update(reviews)
    .set({ approved: !review.approved })
    .where(eq(reviews.id, reviewId));

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function deleteReview(reviewId: string) {
  await requireAdmin();
  await db.delete(reviews).where(eq(reviews.id, reviewId));
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function deleteInquiry(inquiryId: string) {
  await requireAdmin();
  await db.delete(contactDms).where(eq(contactDms.id, inquiryId));
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function createCoupon(formData: FormData) {
  await requireAdmin();
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const discountPercent = Number(formData.get("discountPercent") ?? "0");
  const minProjects = Number(formData.get("minProjects") ?? "2");

  if (!code || code.length < 2) {
    return { ok: false as const, error: "Coupon code must be at least 2 characters" };
  }
  if (isNaN(discountPercent) || discountPercent < 1 || discountPercent > 100) {
    return { ok: false as const, error: "Discount percent must be between 1 and 100" };
  }

  try {
    await db.insert(coupons).values({
      code,
      discountPercent,
      minProjects,
      active: true,
    });
    revalidatePath("/admin");
    return { ok: true as const };
  } catch (e: unknown) {
    if (
      e instanceof Error &&
      (e as { code?: string }).code === "23505"
    ) {
      return { ok: false as const, error: "Coupon code already exists" };
    }
    // Fallback for adapters / drivers that throw a plain string with "unique" in it.
    if (typeof e === "string" && e.includes("unique")) {
      return { ok: false as const, error: "Coupon code already exists" };
    }
    console.error(e);
    return { ok: false as const, error: "Failed to create coupon" };
  }
}

export async function deleteCoupon(couponId: string) {
  await requireAdmin();
  await db.delete(coupons).where(eq(coupons.id, couponId));
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function toggleCouponActive(couponId: string) {
  await requireAdmin();
  const [coupon] = await db.select().from(coupons).where(eq(coupons.id, couponId)).limit(1);
  if (!coupon) return { ok: false as const, error: "Coupon not found" };

  await db
    .update(coupons)
    .set({ active: !coupon.active })
    .where(eq(coupons.id, couponId));

  revalidatePath("/admin");
  return { ok: true as const };
}

export async function validateCouponCode(code: string, cartCount: number = 1) {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false as const, error: "Please log in to apply coupons" };
  }

  const cleanCode = code.trim().toUpperCase();
  const [coupon] = await db
    .select()
    .from(coupons)
    .where(eq(coupons.code, cleanCode))
    .limit(1);

  if (!coupon || !coupon.active) {
    return { ok: false as const, error: "Invalid or inactive coupon code" };
  }

  // Count active project bookings (non-cancelled)
  const userBookings = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(
      and(
        eq(bookings.userId, session.user.id),
        or(
          eq(bookings.status, "pending"),
          eq(bookings.status, "building"),
          eq(bookings.status, "demo_ready"),
          eq(bookings.status, "awaiting_payment"),
          eq(bookings.status, "paid"),
          eq(bookings.status, "delivered")
        )
      )
    );

  // Requirement: buys min of 2 projects. Since they are booking this one, total projects will be userBookings.length + cartCount
  const projectedTotal = userBookings.length + cartCount;
  if (projectedTotal < coupon.minProjects) {
    return {
      ok: false as const,
      error: `Coupon is only valid when booking a minimum of ${coupon.minProjects} projects. You currently have ${userBookings.length} active bookings and ${cartCount} project(s) in your cart.`,
    };
  }

  return {
    ok: true as const,
    discountPercent: coupon.discountPercent,
    code: coupon.code,
  };
}
