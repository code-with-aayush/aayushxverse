"use server";

import { db } from "@/db";
import { bookings, projects, users, reviews, contactDms, coupons, globalSettings, bookingDeliveryItems, resources, notes, posts } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq, desc, and, or, sql } from "drizzle-orm";
import { updateBookingStatus } from "@/app/book/actions";
import { sendDemoReadyEmail, sendBookingConfirmedEmail, sendBookingRejectedEmail, sendDeliveryEmail } from "@/lib/email";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { stripHtml } from "@/lib/security";
import {
  deletePrivateDeliveryObject,
  getPrivateDeliveryObject,
  deletePublicMedia,
  getPublicMediaUrl,
} from "@/lib/storage";
import {
  isSafeDeliveryStorageKey,
  isSafeHttpsUrl,
  isZipSignature,
  normalizeDisplayFilename,
  isSafeProjectMediaKey,
} from "@/lib/uploads";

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

// ============================================================
// Booking Confirmation
// ============================================================

export async function confirmBooking(bookingId: string) {
  await requireAdmin();

  const [row] = await db
    .select({ booking: bookings, project: projects, user: users })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!row) return { ok: false as const, error: "Booking not found" };
  if (row.booking.status !== "confirmation_pending") {
    return { ok: false as const, error: "Booking is not awaiting confirmation" };
  }

  await db
    .update(bookings)
    .set({ status: "pending" })
    .where(eq(bookings.id, bookingId));

  sendBookingConfirmedEmail({
    userName: row.user.name,
    userEmail: row.user.email ?? "",
    projectName: row.project.name,
  }).catch((e) => console.error("[email] booking-confirmed failed:", e));

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true as const };
}

export async function rejectBooking(bookingId: string, reason?: string) {
  await requireAdmin();

  // Cap reason length to prevent oversized DB writes
  const sanitizedReason = reason ? stripHtml(reason).slice(0, 500) : undefined;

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
    .set({ status: "cancelled" })
    .where(eq(bookings.id, bookingId));

  sendBookingRejectedEmail({
    userName: row.user.name,
    userEmail: row.user.email ?? "",
    projectName: row.project.name,
    reason: sanitizedReason,
  }).catch((e) => console.error("[email] booking-rejected failed:", e));

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true as const };
}

// ============================================================

export async function setStatus(formData: FormData) {
  await requireAdmin();
  const result = await updateBookingStatus(formData);
  return result;
}

export async function deleteBooking(bookingId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireAdmin();

  const [row] = await db
    .select({ booking: bookings })
    .from(bookings)
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!row) return { ok: false, error: "Booking not found" };
  if (row.booking.status !== "cancelled") {
    return { ok: false, error: "Only cancelled bookings can be deleted" };
  }

  await db.delete(bookings).where(eq(bookings.id, bookingId));

  revalidatePath("/admin");
  return { ok: true };
}


// ============================================================
// Reviews
// ============================================================

export async function toggleReviewApproval(reviewId: string) {
  await requireAdmin();
  const [review] = await db.select().from(reviews).where(eq(reviews.id, reviewId)).limit(1);
  if (!review) return { ok: false as const, error: "Review not found" };

  await db
    .update(reviews)
    .set({ approved: !review.approved })
    .where(eq(reviews.id, reviewId));

  updateTag("reviews");
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function deleteReview(reviewId: string) {
  await requireAdmin();
  await db.delete(reviews).where(eq(reviews.id, reviewId));
  updateTag("reviews");
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/admin");
  return { ok: true as const };
}

// ============================================================
// Inquiries
// ============================================================

export async function deleteInquiry(inquiryId: string) {
  await requireAdmin();
  await db.delete(contactDms).where(eq(contactDms.id, inquiryId));
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function acceptInquiry(inquiryId: string) {
  await requireAdmin();
  const [inquiry] = await db.select().from(contactDms).where(eq(contactDms.id, inquiryId)).limit(1);
  if (!inquiry) return { ok: false as const, error: "Inquiry not found" };

  await db
    .update(contactDms)
    .set({ status: "accepted" })
    .where(eq(contactDms.id, inquiryId));

  const { sendInquiryStatusEmail } = await import("@/lib/email");
  sendInquiryStatusEmail({
    name: inquiry.name,
    email: inquiry.email,
    message: inquiry.message,
    status: "accepted",
  }).catch((e) => console.error("[email] inquiry-accept failed:", e));

  revalidatePath("/admin");
  return { ok: true as const };
}

export async function declineInquiry(inquiryId: string) {
  await requireAdmin();
  const [inquiry] = await db.select().from(contactDms).where(eq(contactDms.id, inquiryId)).limit(1);
  if (!inquiry) return { ok: false as const, error: "Inquiry not found" };

  await db
    .update(contactDms)
    .set({ status: "declined" })
    .where(eq(contactDms.id, inquiryId));

  const { sendInquiryStatusEmail } = await import("@/lib/email");
  sendInquiryStatusEmail({
    name: inquiry.name,
    email: inquiry.email,
    message: inquiry.message,
    status: "declined",
  }).catch((e) => console.error("[email] inquiry-decline failed:", e));

  revalidatePath("/admin");
  return { ok: true as const };
}

// ============================================================
// Coupons (with usage limits + expiry)
// ============================================================

export async function createCoupon(formData: FormData) {
  await requireAdmin();
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const discountPercent = Number(formData.get("discountPercent") ?? "0");
  const minProjects = Number(formData.get("minProjects") ?? "2");
  const maxUsagesRaw = formData.get("maxUsages");
  const maxUsages = maxUsagesRaw && maxUsagesRaw !== "" ? Number(maxUsagesRaw) : null;
  const expiresAtRaw = formData.get("expiresAt");
  const expiresAt = expiresAtRaw && expiresAtRaw !== "" ? new Date(String(expiresAtRaw)) : null;

  if (!code || code.length < 2) {
    return { ok: false as const, error: "Coupon code must be at least 2 characters" };
  }
  if (isNaN(discountPercent) || discountPercent < 1 || discountPercent > 100) {
    return { ok: false as const, error: "Discount percent must be between 1 and 100" };
  }
  if (maxUsages !== null && (isNaN(maxUsages) || maxUsages < 1)) {
    return { ok: false as const, error: "Max usages must be at least 1" };
  }
  if (expiresAt && isNaN(expiresAt.getTime())) {
    return { ok: false as const, error: "Invalid expiry date" };
  }

  try {
    await db.insert(coupons).values({
      code,
      discountPercent,
      minProjects,
      active: true,
      maxUsages,
      usageCount: 0,
      expiresAt,
    });
    revalidatePath("/admin");
    return { ok: true as const };
  } catch (e: unknown) {
    if (e instanceof Error && (e as { code?: string }).code === "23505") {
      return { ok: false as const, error: "Coupon code already exists" };
    }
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

  // Check expiry
  if (coupon.expiresAt && new Date() > coupon.expiresAt) {
    return { ok: false as const, error: "This coupon has expired" };
  }

  // Check usage limit
  if (coupon.maxUsages !== null && coupon.usageCount >= coupon.maxUsages) {
    return { ok: false as const, error: "This coupon has reached its usage limit" };
  }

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

// Atomically increment usage count only if the limit has not yet been reached.
// This prevents the TOCTOU race where two concurrent requests both pass
// validateCouponCode's limit check and then both call this function,
// pushing usage_count past max_usages.
export async function incrementCouponUsage(couponCode: string) {
  await db
    .update(coupons)
    .set({ usageCount: sql`${coupons.usageCount} + 1` })
    .where(
      and(
        eq(coupons.code, couponCode),
        // Only increment if: unlimited (max_usages IS NULL) OR still under the cap
        or(
          sql`${coupons.maxUsages} IS NULL`,
          sql`${coupons.usageCount} < ${coupons.maxUsages}`
        )
      )
    );
}

// ============================================================
// Project CRUD
// ============================================================

const projectSchema = z.object({
  name: z.string().min(2).max(100).transform(stripHtml),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and dashes only").transform(stripHtml),
  tagline: z.string().min(5).max(200).transform(stripHtml),
  category: z.enum(["agri", "realestate", "health", "finance", "legal"]),
  price: z.string().min(1).max(50).transform(stripHtml),
  priceAmountPaise: z.coerce.number().min(0),
  problem: z.string().min(10).max(2000).transform(stripHtml),
  features: z.string().min(1).max(3000), // comma-separated
  tech: z.string().min(1).max(1000),     // comma-separated
  interviewNote: z.string().min(5).max(2000).transform(stripHtml),
  projectType: z.enum(["mini", "major"]).default("mini"),
  maxSlots: z.coerce.number().min(1).optional().nullable(),
  mediaKey: z.string().optional().nullable(),
  mediaUrl: z.string().optional().nullable(),
});

export async function createProject(formData: FormData) {
  await requireAdmin();

  const raw = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    tagline: formData.get("tagline"),
    category: formData.get("category"),
    price: formData.get("price"),
    priceAmountPaise: formData.get("priceAmountPaise"),
    problem: formData.get("problem"),
    features: formData.get("features"),
    tech: formData.get("tech"),
    interviewNote: formData.get("interviewNote"),
    projectType: formData.get("projectType") ?? "mini",
    maxSlots: formData.get("maxSlots") || null,
    mediaKey: formData.get("mediaKey") ? String(formData.get("mediaKey")).trim() : null,
    mediaUrl: formData.get("mediaUrl") ? String(formData.get("mediaUrl")).trim() : null,
  };

  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const data = parsed.data;
  const featuresArr = data.features.split(",").map((f) => f.trim()).filter(Boolean);
  const techArr = data.tech.split(",").map((t) => t.trim()).filter(Boolean);

  let validatedMediaKey: string | null = null;
  let resolvedMediaUrl: string | null = null;

  if (data.mediaKey) {
    if (!isSafeProjectMediaKey(data.mediaKey)) {
      return { ok: false as const, error: "Invalid project media key format." };
    }
    validatedMediaKey = data.mediaKey;
    resolvedMediaUrl = getPublicMediaUrl(data.mediaKey, data.mediaUrl);
  }

  try {
    await db.insert(projects).values({
      slug: data.slug,
      name: data.name,
      tagline: data.tagline,
      category: data.category,
      price: data.price,
      priceAmountPaise: data.priceAmountPaise,
      problem: data.problem,
      features: featuresArr,
      tech: techArr,
      interviewNote: data.interviewNote,
      status: "active",
      projectType: data.projectType,
      maxSlots: data.maxSlots ?? null,
      mediaKey: validatedMediaKey,
      mediaProvider: "vercel",
      mediaUrl: resolvedMediaUrl,
    });
    updateTag("projects");
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/admin");
    return { ok: true as const };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("unique") || msg.includes("23505")) {
      return { ok: false as const, error: "A project with this slug already exists" };
    }
    console.error("[createProject]", e);
    return { ok: false as const, error: "Failed to create project" };
  }
}

export async function updateProject(formData: FormData) {
  await requireAdmin();

  const projectId = String(formData.get("projectId") ?? "");
  if (!projectId) return { ok: false as const, error: "Project ID required" };

  const raw = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    tagline: formData.get("tagline"),
    category: formData.get("category"),
    price: formData.get("price"),
    priceAmountPaise: formData.get("priceAmountPaise"),
    problem: formData.get("problem"),
    features: formData.get("features"),
    tech: formData.get("tech"),
    interviewNote: formData.get("interviewNote"),
    projectType: formData.get("projectType") ?? "mini",
    maxSlots: formData.get("maxSlots") || null,
    mediaKey: formData.get("mediaKey") !== null ? String(formData.get("mediaKey")).trim() : undefined,
    mediaUrl: formData.get("mediaUrl") !== null ? String(formData.get("mediaUrl")).trim() : undefined,
  };

  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const data = parsed.data;
  const featuresArr = data.features.split(",").map((f) => f.trim()).filter(Boolean);
  const techArr = data.tech.split(",").map((t) => t.trim()).filter(Boolean);

  const [existing] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  if (!existing) {
    return { ok: false as const, error: "Project not found" };
  }

  let finalMediaKey = existing.mediaKey;
  let finalMediaUrl = existing.mediaUrl;

  if (data.mediaKey !== undefined) {
    if (!data.mediaKey) {
      finalMediaKey = null;
      finalMediaUrl = null;
    } else {
      if (!isSafeProjectMediaKey(data.mediaKey)) {
        return { ok: false as const, error: "Invalid project media key format." };
      }
      finalMediaKey = data.mediaKey;
      finalMediaUrl = getPublicMediaUrl(data.mediaKey, data.mediaUrl);
    }
  }

  try {
    await db.update(projects).set({
      slug: data.slug,
      name: data.name,
      tagline: data.tagline,
      category: data.category,
      price: data.price,
      priceAmountPaise: data.priceAmountPaise,
      problem: data.problem,
      features: featuresArr,
      tech: techArr,
      interviewNote: data.interviewNote,
      projectType: data.projectType,
      maxSlots: data.maxSlots ?? null,
      mediaKey: finalMediaKey,
      mediaProvider: "vercel",
      mediaUrl: finalMediaUrl,
      updatedAt: new Date(),
    }).where(eq(projects.id, projectId));

    if (existing.mediaKey && existing.mediaKey !== finalMediaKey) {
      void deletePublicMedia(existing.mediaKey);
    }

    updateTag("projects");
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/admin");
    revalidatePath(`/projects/${existing.slug}`);
    if (data.slug !== existing.slug) {
      revalidatePath(`/projects/${data.slug}`);
    }
    return { ok: true as const };
  } catch (e: unknown) {
    console.error("[updateProject]", e);
    return { ok: false as const, error: "Failed to update project" };
  }
}

export async function deleteProjectMedia(projectId: string) {
  await requireAdmin();

  const [existing] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  if (!existing) {
    return { ok: false as const, error: "Project not found" };
  }

  try {
    await db
      .update(projects)
      .set({ mediaKey: null, mediaUrl: null, updatedAt: new Date() })
      .where(eq(projects.id, projectId));

    if (existing.mediaKey) {
      await deletePublicMedia(existing.mediaKey);
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath(`/projects/${existing.slug}`);
    return { ok: true as const };
  } catch (e: unknown) {
    console.error("[deleteProjectMedia]", e);
    return { ok: false as const, error: "Failed to delete project media" };
  }
}

export async function updateProjectStatus(projectId: string, status: "active" | "paused" | "archived") {
  await requireAdmin();
  await db.update(projects).set({ status, updatedAt: new Date() }).where(eq(projects.id, projectId));
  updateTag("projects");
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function updateProjectType(projectId: string, projectType: "mini" | "major") {
  await requireAdmin();
  await db.update(projects).set({ projectType, updatedAt: new Date() }).where(eq(projects.id, projectId));
  updateTag("projects");
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function deleteProject(projectId: string) {
  await requireAdmin();
  // Soft-delete: set to archived
  await db.update(projects).set({ status: "archived", updatedAt: new Date() }).where(eq(projects.id, projectId));
  updateTag("projects");
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function toggleBookingsPaused(paused: boolean) {
  await requireAdmin();
  const value = paused ? "true" : "false";

  // Upsert the stop_bookings setting
  await db
    .insert(globalSettings)
    .values({ key: "stop_bookings", value })
    .onConflictDoUpdate({
      target: globalSettings.key,
      set: { value, updatedAt: new Date() },
    });

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/cart");
  revalidatePath("/book/[projectSlug]", "layout");
  return { ok: true as const, paused };
}

// ============================================================
// Project delivery
// ============================================================

const deliveryItemInput = z.discriminatedUnion("type", [
  z.object({ type: z.literal("link"), label: z.string(), value: z.string() }),
  z.object({ type: z.literal("note"), label: z.string(), value: z.string() }),
  z.object({
    type: z.literal("file"),
    label: z.string(),
    value: z.string(),
    originalFilename: z.string(),
    sizeBytes: z.number().int().positive().max(300 * 1024 * 1024),
  }),
]);

function cleanDeliveryText(value: string, max: number) {
  return stripHtml(value).trim().slice(0, max);
}

async function verifyUploadedZip(storageKey: string) {
  const object = await getPrivateDeliveryObject(storageKey);
  if (!object || object.size < 4 || object.size > 300 * 1024 * 1024) return false;
  const reader = object.stream.getReader();
  try {
    const { value } = await reader.read();
    return Boolean(value && isZipSignature(value));
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

export async function markDemoReady(formData: FormData) {
  await requireAdmin();
  const bookingId = String(formData.get("bookingId") ?? "");
  const rawDemoUrl = String(formData.get("demoUrl") ?? "");
  const rawItems = formData.get("items") ? String(formData.get("items")) : null;

  // Validate and enforce https:// to prevent javascript: URL injection in emails
  const urlSchema = z.string().url("Invalid demo URL").refine((val) => val.startsWith("https://"), {
    message: "Demo URL must start with https://",
  });
  const urlParsed = urlSchema.safeParse(rawDemoUrl);
  if (!urlParsed.success) {
    return { ok: false as const, error: urlParsed.error.issues[0].message };
  }
  const demoUrl = urlParsed.data;

  const [row] = await db
    .select({ booking: bookings, project: projects, user: users })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!row) return { ok: false as const, error: "Booking not found" };

  // If new draft items were submitted together with demo ready action, save them first
  if (rawItems) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawItems);
    } catch {
      return { ok: false as const, error: "Invalid delivery items format." };
    }
    const validated = z.array(deliveryItemInput).safeParse(parsed);
    if (!validated.success) {
      return { ok: false as const, error: validated.error.issues[0]?.message || "Invalid items." };
    }
    const existing = await db
      .select({ id: bookingDeliveryItems.id })
      .from(bookingDeliveryItems)
      .where(eq(bookingDeliveryItems.bookingId, bookingId));

    if (existing.length + validated.data.length > 10) {
      return { ok: false as const, error: "Maximum 10 delivery items permitted." };
    }

    const itemsToInsert: (typeof bookingDeliveryItems.$inferInsert)[] = [];
    for (let index = 0; index < validated.data.length; index++) {
      const input = validated.data[index];
      const label = cleanDeliveryText(input.label, 100);
      if (!label) return { ok: false as const, error: "Every delivery item needs a label." };

      if (input.type === "link") {
        if (!isSafeHttpsUrl(input.value) || input.value.length > 2000) {
          return { ok: false as const, error: "Links must be HTTPS URLs without embedded credentials." };
        }
        itemsToInsert.push({
          bookingId,
          type: "link",
          label,
          value: input.value.trim(),
          sortOrder: existing.length + index,
        });
      } else if (input.type === "note") {
        const value = cleanDeliveryText(input.value, 2000);
        if (!value) return { ok: false as const, error: "Notes cannot be empty." };
        itemsToInsert.push({
          bookingId,
          type: "note",
          label,
          value,
          sortOrder: existing.length + index,
        });
      } else if (input.type === "file") {
        itemsToInsert.push({
          bookingId,
          type: "file",
          label,
          value: input.value,
          originalFilename: normalizeDisplayFilename(input.originalFilename),
          sizeBytes: input.sizeBytes,
          storageProvider: process.env.BLOB_READ_WRITE_TOKEN ? "vercel" : "local",
          sortOrder: existing.length + index,
        });
      }
    }
    if (itemsToInsert.length > 0) {
      await db.insert(bookingDeliveryItems).values(itemsToInsert);
    }
  }

  // Ensure at least one delivery item exists before demo can be sent
  const totalItems = await db
    .select({ id: bookingDeliveryItems.id })
    .from(bookingDeliveryItems)
    .where(eq(bookingDeliveryItems.bookingId, bookingId));

  if (totalItems.length === 0) {
    return {
      ok: false as const,
      error: "Please add at least one delivery item (e.g. source code ZIP, repo link) before sending the demo.",
    };
  }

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

export async function addDeliveryItems(formData: FormData) {
  await requireAdmin();
  const bookingId = String(formData.get("bookingId") ?? "");
  const rawItems = String(formData.get("items") ?? "");

  let parsedItems: z.infer<typeof deliveryItemInput>[];
  try {
    parsedItems = z.array(deliveryItemInput).min(1).max(10).parse(JSON.parse(rawItems));
  } catch {
    return { ok: false as const, error: "Add at least one valid delivery item." };
  }

  const [row] = await db
    .select({ booking: bookings, project: projects, user: users })
    .from(bookings)
    .innerJoin(projects, eq(bookings.projectId, projects.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!row) return { ok: false as const, error: "Booking not found." };
  if (row.booking.status === "cancelled" || row.booking.status === "confirmation_pending") {
    return { ok: false as const, error: "This booking cannot be delivered yet." };
  }

  const existing = await db
    .select({ id: bookingDeliveryItems.id })
    .from(bookingDeliveryItems)
    .where(eq(bookingDeliveryItems.bookingId, bookingId));
  if (existing.length + parsedItems.length > 10) {
    return { ok: false as const, error: "Maximum 10 delivery items per booking." };
  }

  const items: Array<typeof bookingDeliveryItems.$inferInsert> = [];
  for (let index = 0; index < parsedItems.length; index += 1) {
    const input = parsedItems[index];
    const label = cleanDeliveryText(input.label, 100);
    if (!label) return { ok: false as const, error: "Every delivery item needs a label." };

    if (input.type === "link") {
      const value = input.value.trim();
      if (!isSafeHttpsUrl(value) || value.length > 2000) {
        return { ok: false as const, error: "Links must be HTTPS URLs without embedded credentials." };
      }
      items.push({ bookingId, type: "link", label, value, sortOrder: existing.length + index });
      continue;
    }

    if (input.type === "note") {
      const value = cleanDeliveryText(input.value, 2000);
      if (!value) return { ok: false as const, error: "Notes cannot be empty." };
      items.push({ bookingId, type: "note", label, value, sortOrder: existing.length + index });
      continue;
    }

    if (!isSafeDeliveryStorageKey(input.value, bookingId)) {
      return { ok: false as const, error: "Invalid uploaded ZIP file." };
    }
    if (!(await verifyUploadedZip(input.value))) {
      await deletePrivateDeliveryObject(input.value).catch(() => undefined);
      return { ok: false as const, error: "The uploaded file is not a valid ZIP archive." };
    }
    items.push({
      bookingId,
      type: "file",
      label,
      value: input.value,
      originalFilename: normalizeDisplayFilename(input.originalFilename),
      sizeBytes: input.sizeBytes,
      storageProvider: "vercel",
      sortOrder: existing.length + index,
    });
  }

  await db.insert(bookingDeliveryItems).values(items);
  await db.update(bookings).set({ status: "delivered" }).where(eq(bookings.id, bookingId));

  sendDeliveryEmail({
    userName: row.user.name,
    userEmail: row.user.email ?? "",
    projectName: row.project.name,
  }).catch((error) => console.error("[email] delivery failed:", error));

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true as const };
}

export async function deleteDeliveryItem(itemId: string) {
  await requireAdmin();
  const [item] = await db.select().from(bookingDeliveryItems).where(eq(bookingDeliveryItems.id, itemId)).limit(1);
  if (!item) return { ok: false as const, error: "Delivery item not found." };

  await db.delete(bookingDeliveryItems).where(eq(bookingDeliveryItems.id, itemId));
  if (item.type === "file") {
    deletePrivateDeliveryObject(item.value).catch((error) => console.error("[delivery] blob cleanup failed:", error));
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true as const };
}

export async function updateDeliveryItem(formData: FormData) {
  await requireAdmin();
  const itemId = String(formData.get("itemId") ?? "");
  const label = cleanDeliveryText(String(formData.get("label") ?? ""), 100);
  const rawValue = String(formData.get("value") ?? "");

  if (!itemId) return { ok: false as const, error: "Delivery item ID is required." };
  if (!label) return { ok: false as const, error: "Every delivery item needs a label." };

  const [item] = await db
    .select()
    .from(bookingDeliveryItems)
    .where(eq(bookingDeliveryItems.id, itemId))
    .limit(1);

  if (!item) return { ok: false as const, error: "Delivery item not found." };

  if (item.type === "link") {
    const value = rawValue.trim();
    if (!isSafeHttpsUrl(value) || value.length > 2000) {
      return { ok: false as const, error: "Links must be HTTPS URLs without embedded credentials." };
    }
    await db
      .update(bookingDeliveryItems)
      .set({ label, value })
      .where(eq(bookingDeliveryItems.id, itemId));
  } else if (item.type === "note") {
    const value = cleanDeliveryText(rawValue, 2000);
    if (!value) return { ok: false as const, error: "Notes cannot be empty." };
    await db
      .update(bookingDeliveryItems)
      .set({ label, value })
      .where(eq(bookingDeliveryItems.id, itemId));
  } else if (item.type === "file") {
    await db
      .update(bookingDeliveryItems)
      .set({ label })
      .where(eq(bookingDeliveryItems.id, itemId));
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { ok: true as const };
}

// ============================================================
// Aayushxverse content CMS
// ============================================================

export async function saveResourceAction(formData: FormData) {
  await requireAdmin();
  const parsed = contentBaseSchema.safeParse({
    id: formData.get("id") || undefined, slug: formData.get("slug"), title: formData.get("title"),
    description: formData.get("description"), category: formData.get("category"),
    contentMarkdown: formData.get("contentMarkdown"), isPublished: isChecked(formData),
  });
  if (!parsed.success || !["ai-tools", "web-dev", "dev-setup", "productivity"].includes(parsed.data?.category ?? "")) {
    return { ok: false as const, error: parsed.error?.issues[0]?.message ?? "Invalid resource details." };
  }
  const values = {
    ...parsed.data,
    category: parsed.data.category as "ai-tools" | "web-dev" | "dev-setup" | "productivity",
    videoUrl: String(formData.get("videoUrl") ?? "").trim() || null,
    seoTitle: readOptionalSeoText(formData.get("seoTitle"), 180),
    seoDescription: readOptionalSeoText(formData.get("seoDescription"), 320),
    coverImageUrl: String(formData.get("coverImageUrl") ?? "").trim() || null,
    readTime: String(formData.get("readTime") ?? "5 min").trim().slice(0, 30),
    tags: readTags(formData.get("tags")),
    updatedAt: new Date(),
  };
  try {
    if (values.id) await db.update(resources).set(values).where(eq(resources.id, values.id));
    else await db.insert(resources).values(values);
    revalidateContent();
    return { ok: true as const };
  } catch { return { ok: false as const, error: "That resource slug is already in use." }; }
}

export async function deleteResourceAction(id: string) {
  await requireAdmin();
  await db.delete(resources).where(eq(resources.id, id));
  revalidateContent();
  return { ok: true as const };
}

export async function saveNoteAction(formData: FormData) {
  await requireAdmin();
  const parsed = contentBaseSchema.safeParse({
    id: formData.get("id") || undefined, slug: formData.get("slug"), title: formData.get("title"),
    description: formData.get("description"), category: formData.get("category"),
    contentMarkdown: formData.get("contentMarkdown"), isPublished: isChecked(formData),
  });
  if (!parsed.success || !["viva-prep", "full-stack", "college-srs", "interview"].includes(parsed.data?.category ?? "")) {
    return { ok: false as const, error: parsed.error?.issues[0]?.message ?? "Invalid note details." };
  }
  const values = {
    ...parsed.data,
    category: parsed.data.category as "viva-prep" | "full-stack" | "college-srs" | "interview",
    seoTitle: readOptionalSeoText(formData.get("seoTitle"), 180),
    seoDescription: readOptionalSeoText(formData.get("seoDescription"), 320),
    downloadUrl: String(formData.get("downloadUrl") ?? "").trim() || null,
    coverImageUrl: String(formData.get("coverImageUrl") ?? "").trim() || null,
    tags: readTags(formData.get("tags")),
    updatedAt: new Date(),
  };
  try {
    if (values.id) await db.update(notes).set(values).where(eq(notes.id, values.id));
    else await db.insert(notes).values(values);
    revalidateContent();
    return { ok: true as const };
  } catch { return { ok: false as const, error: "That note slug is already in use." }; }
}

export async function deleteNoteAction(id: string) {
  await requireAdmin();
  await db.delete(notes).where(eq(notes.id, id));
  revalidateContent();
  return { ok: true as const };
}

export async function savePostAction(formData: FormData) {
  await requireAdmin();
  const parsed = contentBaseSchema.safeParse({
    id: formData.get("id") || undefined, slug: formData.get("slug"), title: formData.get("title"),
    description: formData.get("excerpt"), category: formData.get("category"),
    contentMarkdown: formData.get("contentMarkdown"), isPublished: isChecked(formData),
  });
  if (!parsed.success || !["web-development", "career", "student-life", "ai-tools", "project-guides"].includes(parsed.data?.category ?? "")) {
    return { ok: false as const, error: parsed.error?.issues[0]?.message ?? "Invalid article details." };
  }

  // Preserve the original publishedAt when editing an existing published post.
  // Only stamp a new date when the post is being published for the first time.
  let publishedAt: Date | null = null;
  if (parsed.data.isPublished) {
    if (parsed.data.id) {
      // Editing: keep whatever publishedAt is already in the DB.
      const [existing] = await db
        .select({ publishedAt: posts.publishedAt })
        .from(posts)
        .where(eq(posts.id, parsed.data.id))
        .limit(1);
      publishedAt = existing?.publishedAt ?? new Date();
    } else {
      // New post being published immediately.
      publishedAt = new Date();
    }
  }

  const values = {
    id: parsed.data.id,
    slug: parsed.data.slug,
    title: parsed.data.title,
    excerpt: parsed.data.description,
    category: parsed.data.category as "web-development" | "career" | "student-life" | "ai-tools" | "project-guides",
    contentMarkdown: parsed.data.contentMarkdown,
    isPublished: parsed.data.isPublished,
    tags: readTags(formData.get("tags")),
    coverImageUrl: String(formData.get("coverImageUrl") ?? "").trim() || null,
    seoTitle: readOptionalSeoText(formData.get("seoTitle"), 180),
    seoDescription: readOptionalSeoText(formData.get("seoDescription"), 320),
    publishedAt,
    updatedAt: new Date(),
  };
  try {
    if (values.id) await db.update(posts).set(values).where(eq(posts.id, values.id));
    else await db.insert(posts).values(values);
    revalidateContent();
    return { ok: true as const };
  } catch { return { ok: false as const, error: "That article slug is already in use." }; }
}

export async function deletePostAction(id: string) {
  await requireAdmin();
  await db.delete(posts).where(eq(posts.id, id));
  revalidateContent();
  return { ok: true as const };
}

const contentBaseSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(3).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens."),
  title: z.string().trim().min(3).max(180).transform(stripHtml),
  description: z.string().trim().min(10).max(500).transform(stripHtml),
  category: z.string().trim(),
  contentMarkdown: z.string().trim().min(20).max(100000),
  isPublished: z.boolean(),
});

function readTags(value: FormDataEntryValue | null) {
  return String(value ?? "").split(",").map((tag) => stripHtml(tag.trim()).toLowerCase()).filter(Boolean).slice(0, 12);
}

function readOptionalSeoText(value: FormDataEntryValue | null, maxLength: number) {
  const cleaned = stripHtml(String(value ?? "").trim()).slice(0, maxLength);
  return cleaned || null;
}

function isChecked(formData: FormData) {
  return formData.get("isPublished") === "on";
}

function revalidateContent() {
  ["/", "/admin", "/resources", "/notes", "/blog", "/sitemap.xml"].forEach((path) => revalidatePath(path));
  // The detail routes are statically generated per slug, so the list-page purge above
  // does not reach them. Purging the dynamic segment clears every slug under it, which
  // is what we want: a save can add, edit, unpublish, or rename an entry.
  ["/resources/[slug]", "/notes/[slug]", "/blog/[slug]"].forEach((route) => revalidatePath(route, "page"));
}
