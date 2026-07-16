"use server";

import { db } from "@/db";
import { reviews, contactDms } from "@/db/schema";
import { reviewSchema } from "@/lib/validators";
import { getClientIp, rateLimit } from "@/lib/ratelimit";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { stripHtml } from "@/lib/security";


export type FeedbackResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function submitFeedback(formData: FormData): Promise<FeedbackResult> {
  // 1. Honeypot check
  const honeypot = formData.get("confirm_email");
  if (honeypot && honeypot.toString().length > 0) {
    return { ok: false, error: "Spam detected." };
  }

  // 2. Rate limit check (5 requests/IP/hour)
  const ip = await getClientIp();
  const limitRes = await rateLimit(ip, 5, 3600, "feedback");
  if (!limitRes.success) {
    return {
      ok: false,
      error: "Too many feedback submissions. Please wait before submitting again.",
    };
  }

  // 3. Validation
  const parsed = reviewSchema.safeParse({
    name: formData.get("name"),
    role: formData.get("role"),
    projectSlug: formData.get("projectSlug"),
    stars: formData.get("stars"),
    content: formData.get("content"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString() ?? "_";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  // 4. Save to Database (defaults to unapproved)
  try {
    await db.insert(reviews).values({
      name: parsed.data.name,
      role: parsed.data.role,
      projectSlug: parsed.data.projectSlug || null,
      stars: parsed.data.stars,
      content: parsed.data.content,
      approved: false, // Must be approved by admin!
    });
  } catch (err) {
    console.error("[db] failed to save public review:", err);
    return { ok: false, error: "Database error. Please try again later." };
  }

  revalidatePath("/");
  return { ok: true };
}

export type SupportMessageResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const supportMessageSchema = z.object({
  name: z.string().min(2).max(100).transform(stripHtml),
  email: z.string().email().max(254),
  message: z.string().min(10).max(2000).transform(stripHtml),
});

export async function submitSupportMessage(formData: FormData): Promise<SupportMessageResult> {
  const honeypot = formData.get("confirm_email");
  if (honeypot && honeypot.toString().length > 0) {
    return { ok: false, error: "Spam detected." };
  }

  const ip = await getClientIp();
  const limitRes = await rateLimit(ip, 5, 3600, "support");
  if (!limitRes.success) {
    return { ok: false, error: "Too many support requests. Please try again later." };
  }

  const parsed = supportMessageSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString() ?? "_";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  try {
    await db.insert(contactDms).values({
      name: parsed.data.name,
      email: parsed.data.email,
      message: parsed.data.message,
      source: "support",
      status: "pending",
    });
  } catch (err) {
    console.error("[db] failed to save support DM:", err);
    return { ok: false, error: "Database error. Please try again later." };
  }

  const { sendContactEmail } = await import("@/lib/email");
  await sendContactEmail({
    name: parsed.data.name,
    email: parsed.data.email,
    message: parsed.data.message,
  }).catch((e) => console.error("[email] support message failed:", e));

  revalidatePath("/admin");
  return { ok: true };
}

const demoCallSchema = z.object({
  name: z.string().min(2).max(100).transform(stripHtml),
  email: z.string().email().max(254),
  phone: z.string().min(10).max(20).transform(stripHtml),
  date: z.string().min(1).max(50).transform(stripHtml),
  timeSlot: z.string().min(1).max(50).transform(stripHtml),
  notes: z.string().max(2000).transform(stripHtml).optional(),
});

export async function submitDemoCallRequest(formData: FormData): Promise<SupportMessageResult> {
  const honeypot = formData.get("confirm_email");
  if (honeypot && honeypot.toString().length > 0) {
    return { ok: false, error: "Spam detected." };
  }

  const ip = await getClientIp();
  const limitRes = await rateLimit(ip, 5, 3600, "demo_call");
  if (!limitRes.success) {
    return { ok: false, error: "Too many requests. Please try again later." };
  }

  const parsed = demoCallSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    date: formData.get("date"),
    timeSlot: formData.get("timeSlot"),
    notes: formData.get("notes") || "",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString() ?? "_";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  const messageText = `DEMO CALL REQUEST
Preferred Date: ${parsed.data.date}
Preferred Time Slot: ${parsed.data.timeSlot}
Phone: ${parsed.data.phone}
Notes: ${parsed.data.notes || "None"}`;

  try {
    await db.insert(contactDms).values({
      name: parsed.data.name,
      email: parsed.data.email,
      message: messageText,
      source: "demo_call",
      status: "pending",
    });
  } catch (err) {
    console.error("[db] failed to save demo call request:", err);
    return { ok: false, error: "Database error. Please try again later." };
  }

  const { sendContactEmail } = await import("@/lib/email");
  await sendContactEmail({
    name: parsed.data.name,
    email: parsed.data.email,
    message: messageText,
  }).catch((e) => console.error("[email] demo call notification failed:", e));

  revalidatePath("/admin");
  return { ok: true };
}
