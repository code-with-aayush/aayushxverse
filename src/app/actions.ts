"use server";

import { db } from "@/db";
import { reviews } from "@/db/schema";
import { reviewSchema } from "@/lib/validators";
import { getClientIp, rateLimit } from "@/lib/ratelimit";
import { revalidatePath } from "next/cache";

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
