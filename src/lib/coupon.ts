/**
 * Coupon usage helpers — plain server-side utility (NOT a "use server" module).
 * Safe to import from API routes, webhooks, and server actions alike.
 */

import { db } from "@/db";
import { coupons } from "@/db/schema";
import { and, eq, or, sql } from "drizzle-orm";

/**
 * Atomically increment a coupon's usage count by 1, but only if the limit
 * hasn't been reached yet. If `maxUsages` is NULL the coupon is unlimited and
 * always qualifies for the increment.
 *
 * Returns `true` when a row was actually updated (i.e. usage was counted).
 */
export async function incrementCouponUsage(couponCode: string): Promise<boolean> {
  const result = await db
    .update(coupons)
    .set({ usageCount: sql`${coupons.usageCount} + 1` })
    .where(
      and(
        eq(coupons.code, couponCode),
        or(
          sql`${coupons.maxUsages} IS NULL`,
          sql`${coupons.usageCount} < ${coupons.maxUsages}`
        )
      )
    )
    .returning({ id: coupons.id });

  return result.length > 0;
}

/**
 * Increment coupon usage once for a set of bookings that share the same
 * coupon code (e.g. a batch cart checkout). Deduplicates so the count only
 * goes up by 1 regardless of how many bookings are in the batch.
 */
export async function incrementCouponUsageForBookings(
  bookings: Array<{ couponCode: string | null }>
): Promise<void> {
  const uniqueCodes = new Set<string>();
  for (const b of bookings) {
    if (b.couponCode) uniqueCodes.add(b.couponCode);
  }

  for (const code of uniqueCodes) {
    await incrementCouponUsage(code);
  }
}
