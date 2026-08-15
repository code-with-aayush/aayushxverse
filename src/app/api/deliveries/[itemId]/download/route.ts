import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { bookingDeliveryItems, bookings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getPrivateDeliveryObject } from "@/lib/storage";

export async function GET(_: Request, context: { params: Promise<{ itemId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse("Unauthorized", { status: 401 });

  const { itemId } = await context.params;
  const [row] = await db
    .select({ item: bookingDeliveryItems, booking: bookings })
    .from(bookingDeliveryItems)
    .innerJoin(bookings, eq(bookingDeliveryItems.bookingId, bookings.id))
    .where(eq(bookingDeliveryItems.id, itemId))
    .limit(1);

  const role = (session.user as { role?: string }).role;
  if (!row || row.item.type !== "file" || (role !== "admin" && row.booking.userId !== session.user.id)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const object = await getPrivateDeliveryObject(row.item.value);
    if (!object) return new NextResponse("Not found", { status: 404 });
    const filename = (row.item.originalFilename ?? "source-code.zip").replace(/["\\\r\n]/g, "_");
    return new NextResponse(object.stream, {
      headers: {
        "Content-Type": object.contentType || "application/zip",
        "Content-Length": String(object.size),
        "Content-Disposition": 'attachment; filename="' + filename + '"',
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[delivery-download]", error);
    return new NextResponse("File delivery is temporarily unavailable.", { status: 503 });
  }
}