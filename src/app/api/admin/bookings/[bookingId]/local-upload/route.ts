import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getClientIp, rateLimit } from "@/lib/ratelimit";
import { MAX_DELIVERY_ZIP_BYTES, isZipSignature } from "@/lib/uploads";
import fs from "fs";
import path from "path";

export async function POST(
  request: Request,
  context: { params: Promise<{ bookingId: string }> }
) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user?.id || role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { bookingId } = await context.params;
  const [booking] = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const ip = await getClientIp();
  const limited = await rateLimit("delivery-local-upload:" + session.user.id + ":" + ip, 20, 600, "delivery-upload");
  if (!limited.success) {
    return NextResponse.json({ error: "Too many uploads. Please try again later." }, { status: 429 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    if (file.size > MAX_DELIVERY_ZIP_BYTES) {
      return NextResponse.json({ error: "File exceeds 300MB limit." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!isZipSignature(new Uint8Array(buffer.subarray(0, 4)))) {
      return NextResponse.json({ error: "File is not a valid ZIP archive." }, { status: 400 });
    }

    const fileId = crypto.randomUUID();
    const relativePath = `delivery/${bookingId}/${fileId}.zip`;
    const targetDir = path.join(process.cwd(), ".local_storage", "delivery", bookingId);
    fs.mkdirSync(targetDir, { recursive: true });
    const targetPath = path.join(targetDir, `${fileId}.zip`);

    fs.writeFileSync(targetPath, buffer);

    return NextResponse.json({ pathname: relativePath });
  } catch (error) {
    console.error("[local-upload]", error);
    return NextResponse.json({ error: "Upload processing failed." }, { status: 500 });
  }
}
