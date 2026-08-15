import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getClientIp, rateLimit } from "@/lib/ratelimit";
import { MAX_DELIVERY_ZIP_BYTES, isSafeDeliveryStorageKey } from "@/lib/uploads";

export async function POST(request: Request) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user?.id || role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "File delivery storage is not configured." }, { status: 503 });
  }

  const ip = await getClientIp();
  const limited = await rateLimit("delivery-upload:" + session.user.id + ":" + ip, 10, 600, "delivery-upload");
  if (!limited.success) {
    return NextResponse.json({ error: "Too many uploads. Please try again later." }, { status: 429 });
  }

  const body = (await request.json()) as HandleUploadBody;
  try {
    const response = await handleUpload({
      request,
      body,
      onBeforeGenerateToken: async (pathname, clientPayload, multipart) => {
        const payload = JSON.parse(clientPayload ?? "{}") as { bookingId?: string };
        const bookingId = payload.bookingId ?? "";
        if (!isSafeDeliveryStorageKey(pathname, bookingId) || !multipart) {
          throw new Error("Invalid delivery upload request.");
        }
        const [booking] = await db.select({ id: bookings.id }).from(bookings).where(eq(bookings.id, bookingId)).limit(1);
        if (!booking) throw new Error("Booking not found.");
        return {
          allowedContentTypes: ["application/zip", "application/x-zip-compressed", "application/octet-stream"],
          maximumSizeInBytes: MAX_DELIVERY_ZIP_BYTES,
          validUntil: Date.now() + 10 * 60 * 1000,
          tokenPayload: JSON.stringify({ bookingId }),
        };
      },
      onUploadCompleted: async () => {
        // Attachment to a booking happens only in addDeliveryItems after server-side verification.
      },
    });
    return NextResponse.json(response);
  } catch (error) {
    console.error("[delivery-upload]", error);
    return NextResponse.json({ error: "Unable to authorize ZIP upload." }, { status: 400 });
  }
}