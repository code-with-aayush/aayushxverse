import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getClientIp, rateLimit } from "@/lib/ratelimit";
import {
  MAX_PROJECT_MEDIA_BYTES,
  validateImageSignature,
  generateProjectMediaPath,
} from "@/lib/uploads";
import { putPublicMedia } from "@/lib/storage";

export async function POST(request: Request) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user?.id || role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = await getClientIp();
  const limited = await rateLimit(
    "project-media-upload:" + session.user.id + ":" + ip,
    10,
    600,
    "project-media-upload"
  );
  if (!limited.success) {
    return NextResponse.json(
      { error: "Too many media uploads. Please wait a few minutes." },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart payload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  if (file.size > MAX_PROJECT_MEDIA_BYTES) {
    return NextResponse.json(
      { error: "Image exceeds 5 MB maximum limit." },
      { status: 400 }
    );
  }

  if (file.size < 12) {
    return NextResponse.json({ error: "File is too small to be a valid image." }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  const validation = validateImageSignature(bytes);
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const pathname = generateProjectMediaPath(validation.ext);

  try {
    const result = await putPublicMedia(pathname, bytes, validation.mime);
    return NextResponse.json({
      ok: true,
      mediaKey: result.pathname,
      mediaUrl: result.url,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to upload project media.";
    console.error("[project-media-upload] Failed to store media:", error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
