"use server";

import { db } from "@/db";
import { bookings, projects } from "@/db/schema";
import { auth } from "@/lib/auth";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { sendCancellationEmail } from "@/lib/email";
import { handleBookingCancellationRecalculation } from "@/app/book/actions";

export async function cancelBooking(bookingId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: "Unauthorized" };
  }

  // 1. Fetch booking and confirm owner + status is pending or building or awaiting_security_payment
  const [row] = await db
    .select({ booking: bookings, project: projects })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .where(and(eq(bookings.id, bookingId), eq(bookings.userId, session.user.id)))
    .limit(1);

  if (!row) {
    return { ok: false, error: "Booking not found" };
  }

  const { booking, project } = row;

  if (
    booking.status !== "pending" &&
    booking.status !== "building" &&
    booking.status !== "awaiting_security_payment"
  ) {
    return { ok: false, error: `Cannot cancel booking with status: ${booking.status}` };
  }

  // 2. Set to cancelled
  await db
    .update(bookings)
    .set({ status: "cancelled" })
    .where(eq(bookings.id, bookingId));

  // 3. Recalculate remaining active bookings if a minimum-project coupon was applied
  await handleBookingCancellationRecalculation(booking.userId, booking.couponCode);

  // 4. Send email to admin
  sendCancellationEmail({
    userName: session.user.name ?? null,
    userEmail: session.user.email ?? "",
    projectName: project.name,
    bookingId: booking.id,
  }).catch((e) => console.error("[email] cancel email alert failed:", e));

  revalidatePath("/dashboard");
  revalidatePath("/admin");

  return { ok: true };
}
