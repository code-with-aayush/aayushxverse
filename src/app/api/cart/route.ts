import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { cartItems, projects } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { stripHtml } from "@/lib/security";
import { getClientIp, rateLimit } from "@/lib/ratelimit";

// GET /api/cart — returns DB cart for logged-in user
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ items: [] });
  }

  const rows = await db
    .select()
    .from(cartItems)
    .where(eq(cartItems.userId, session.user.id));

  return NextResponse.json({ items: rows });
}

const addSchema = z.object({
  projectId: z.string().uuid(),
  projectSlug: z.string().min(1).max(80).transform(stripHtml),
  projectName: z.string().min(1).max(100).transform(stripHtml),
  package: z.enum(["basic", "complete", "complete_call"]).default("complete"),
});

// POST /api/cart — add item to DB cart
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = await getClientIp();
  const limitRes = await rateLimit(ip, 30, 60, "cart_post");
  if (!limitRes.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": "60" } });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = addSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const { projectId, projectSlug, projectName, package: pkg } = parsed.data;

  // Verify project exists
  const [proj] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  if (!proj) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  // Upsert: check if already in cart
  const [existing] = await db
    .select({ id: cartItems.id })
    .from(cartItems)
    .where(and(eq(cartItems.userId, session.user.id), eq(cartItems.projectId, projectId)))
    .limit(1);

  if (!existing) {
    await db.insert(cartItems).values({
      userId: session.user.id,
      projectId,
      projectSlug,
      projectName,
      package: pkg,
    });
  } else {
    // Update package if already in cart
    await db
      .update(cartItems)
      .set({ package: pkg })
      .where(eq(cartItems.id, existing.id));
  }

  return NextResponse.json({ ok: true });
}

// DELETE /api/cart — remove item from DB cart
export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("projectId");
  if (!projectId) {
    return NextResponse.json({ error: "projectId required" }, { status: 400 });
  }

  // Validate projectId is a UUID to prevent arbitrary DB lookups
  const uuidResult = z.string().uuid().safeParse(projectId);
  if (!uuidResult.success) {
    return NextResponse.json({ error: "Invalid projectId" }, { status: 400 });
  }

  await db
    .delete(cartItems)
    .where(and(eq(cartItems.userId, session.user.id), eq(cartItems.projectId, uuidResult.data)));

  return NextResponse.json({ ok: true });
}
