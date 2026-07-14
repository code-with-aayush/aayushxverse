"use server";

import { db } from "@/db";
import { bookings, users, cartItems, type Booking } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getClientIp, rateLimit } from "@/lib/ratelimit";
import { stripHtml } from "@/lib/security";
import { z } from "zod";
import { createRazorpayOrder } from "@/lib/razorpay";
import { validateCouponCode } from "@/app/admin/actions";
import { onBookingCreated } from "@/lib/notify";

const batchBookingSchema = z.object({
  buyerName: z.string().min(2, "Your Name is required").max(100).transform(stripHtml),
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .max(20, "Phone number too long")
    .regex(/^[0-9+\s-]+$/, "Phone number can only contain digits, +, spaces, and dashes")
    .transform(stripHtml),
  college: z.string().min(2, "College name is required").max(100).transform(stripHtml),
  year: z.string().min(1, "Year is required").max(40).transform(stripHtml),
  branch: z.string().min(2, "Branch is required").max(60).transform(stripHtml),
  deliveryDays: z.enum(["2", "4", "6"]),
  bookingType: z.enum(["standard", "security"]),
  couponCode: z.string().max(50).optional().or(z.literal("")).transform((v) => v ? stripHtml(v).toUpperCase() : ""),
  notes: z
    .string()
    .max(2000)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? stripHtml(v) : v)),
  cartItems: z.string(),
});

type CartItem = {
  projectId: string;
  projectSlug: string;
  projectName: string;
  package: "basic" | "complete" | "complete_call";
};

const PLAN_PRICES = {
  basic: 99900,         // ₹999 in paise
  complete: 149900,      // ₹1,499 in paise
  complete_call: 199900, // ₹1,999 in paise
};

export async function createBatchBookings(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    redirect("/login?callbackUrl=/cart");
  }
  const userId = session.user.id;
  const userEmail = session.user.email;

  // 1. Honeypot check
  const honeypot = formData.get("confirm_email");
  if (honeypot && honeypot.toString().length > 0) {
    redirect("/cart?err=Spam+detected");
  }

  // 2. Rate limit check (5 requests/IP/hour)
  const ip = await getClientIp();
  const limitRes = await rateLimit(ip, 5, 3600, "batch_booking");
  if (!limitRes.success) {
    redirect("/cart?err=Too+many+booking+requests.+Please+try+again+later.");
  }

  // 3. Validation
  const parsed = batchBookingSchema.safeParse({
    buyerName: formData.get("buyerName"),
    phone: formData.get("phone"),
    college: formData.get("college"),
    year: formData.get("year"),
    branch: formData.get("branch"),
    deliveryDays: formData.get("deliveryDays"),
    bookingType: formData.get("bookingType"),
    couponCode: formData.get("couponCode"),
    notes: formData.get("notes") ?? "",
    cartItems: formData.get("cartItems"),
  });

  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message ?? "Invalid input";
    redirect(`/cart?err=${encodeURIComponent(first)}`);
  }

  const data = parsed.data;
  let items: CartItem[] = [];
  try {
    items = JSON.parse(data.cartItems);
  } catch {
    redirect("/cart?err=Cart+data+corrupted");
  }

  if (items.length === 0) {
    redirect("/cart?err=Cart+is+empty");
  }

  // 4. Calculations
  const deliveryDays = Number(data.deliveryDays);
  const deliveryFee = deliveryDays === 2 ? 50000 : deliveryDays === 4 ? 10000 : 0;
  
  // Calculate total base price
  let baseTotal = 0;
  for (const item of items) {
    baseTotal += PLAN_PRICES[item.package];
  }
  const subtotal = baseTotal + deliveryFee;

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
    const couponVal = await validateCouponCode(data.couponCode, items.length);
    if (couponVal.ok) {
      couponDiscountPercent = couponVal.discountPercent;
      couponCodeUsed = couponVal.code;
      const couponDiscountAmount = Math.round(discountedAfterSecurity * (couponDiscountPercent / 100));
      discountedAfterSecurity = discountedAfterSecurity - couponDiscountAmount;
    } else {
      redirect(`/cart?err=${encodeURIComponent(couponVal.error)}`);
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
    .where(eq(users.id, userId));

  // 6. Batch create bookings sequentially
  // Note: neon-http driver does not support transactions — we use sequential inserts.
  const isSecurity = data.bookingType === "security";
  let razorpayOrderId = null;

  // Distribute prices proportionally
  let allocatedSum = 0;
  const createdBookings: Booking[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const itemPrice = PLAN_PRICES[item.package];

    // Allocate delivery fee onto the first project for ratio calculation
    const itemSubtotal = itemPrice + (i === 0 ? deliveryFee : 0);
    let allocatedAmount = 0;
    if (i === items.length - 1) {
      allocatedAmount = finalTotal - allocatedSum;
    } else {
      allocatedAmount = Math.round(finalTotal * (itemSubtotal / subtotal));
      allocatedSum += allocatedAmount;
    }

    // First project carries the ₹199 securityAmount flag
    const itemSecurityAmount = isSecurity && i === 0 ? 19900 : 0;

    const [created] = await db
      .insert(bookings)
      .values({
        userId: userId,
        projectId: item.projectId,
        status: isSecurity ? "awaiting_security_payment" : "confirmation_pending",
        totalAmount: allocatedAmount,
        notes: data.notes || null,
        bookingType: data.bookingType,
        securityPaid: false,
        securityAmount: itemSecurityAmount,
        deliveryDays,
        deliveryFee: i === 0 ? deliveryFee : 0,
        discountAppliedPercent,
        couponCode: couponCodeUsed || null,
        couponDiscountPercent,
        buyerName: data.buyerName,
        supportPlan: item.package,
      })
      .returning();

    createdBookings.push(created);
  }

  // Clear database cart for the user
  await db.delete(cartItems).where(eq(cartItems.userId, userId));

  if (isSecurity) {
    // Create a single Razorpay order for the ₹199 deposit
    const firstBooking = createdBookings[0];
    const rzpOrder = await createRazorpayOrder({
      amountPaise: 19900,
      receipt: firstBooking.id,
      notes: {
        isSecurityDeposit: "true",
        bookingIds: createdBookings.map((b) => b.id).join(","),
      },
    });

    razorpayOrderId = rzpOrder.id;

    // Update all bookings with the shared Razorpay security order id
    for (const b of createdBookings) {
      await db
        .update(bookings)
        .set({ securityRazorpayOrderId: rzpOrder.id })
        .where(eq(bookings.id, b.id));
    }
  }

  if (isSecurity && razorpayOrderId) {
    revalidatePath("/dashboard");
    revalidatePath("/admin");
    redirect(`/cart/pay-security?orderId=${razorpayOrderId}`);
  } else {
    // Notify admin & sync with Google sheets for all standard bookings immediately
    for (const b of createdBookings) {
      const matchedItem = items.find((it) => it.projectId === b.projectId);
      await onBookingCreated({
        bookingId: b.id,
        userName: data.buyerName,
        userEmail: userEmail,
        projectName: matchedItem?.projectName ?? "DevProject",
        projectPrice: matchedItem?.package === "basic" ? "₹999" : matchedItem?.package === "complete" ? "₹1,499" : "₹1,999",
        phone: data.phone,
        college: data.college,
        year: data.year,
        branch: data.branch,
        notes: data.notes || undefined,
        createdAt: b.createdAt,
      }).catch((e) => console.error("[notify] batch sync failed:", e));
    }

    revalidatePath("/dashboard");
    revalidatePath("/admin");
    redirect("/book/success");
  }
}
