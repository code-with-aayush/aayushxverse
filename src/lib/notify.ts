import { appendBookingToSheet, appendContactToSheet } from "./sheets";
import { sendNewBookingEmail, sendContactEmail, sendBookingConfirmationToBuyerEmail } from "./email";
import { db } from "@/db";
import { contactDms } from "@/db/schema";

/**
 * Fire-and-forget side effects after a successful DB write.
 * Never throws - failures are logged but don't break the user flow.
 */
export async function onBookingCreated(args: {
  bookingId: string;
  userName: string | null;
  userEmail: string;
  projectName: string;
  projectPrice: string;
  phone: string;
  college: string;
  year: string;
  branch: string;
  notes?: string;
  createdAt: Date;
}) {
  const tasks: Promise<unknown>[] = [
    appendBookingToSheet(args).catch((e) => console.error("[sheets] booking sync failed:", e)),
    sendNewBookingEmail(args).catch((e) => console.error("[email] new-booking email failed:", e)),
    sendBookingConfirmationToBuyerEmail(args.bookingId).catch((e) => console.error("[email] buyer-booking-confirmation email failed:", e)),
  ];
  await Promise.allSettled(tasks);
}

export async function onContactCreated(args: {
  name: string;
  email: string;
  message: string;
  createdAt: Date;
}) {
  // Save backup to DB
  try {
    await db.insert(contactDms).values({
      name: args.name,
      email: args.email,
      message: args.message,
      createdAt: args.createdAt,
    });
  } catch (err) {
    console.error("[db] failed to save contact DM backup:", err);
  }

  const tasks: Promise<unknown>[] = [
    appendContactToSheet(args).catch((e) => console.error("[sheets] contact sync failed:", e)),
    sendContactEmail(args).catch((e) => console.error("[email] contact email failed:", e)),
  ];
  await Promise.allSettled(tasks);
}
