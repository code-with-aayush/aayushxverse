import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { validateImageSignature } from "@/lib/uploads";
import { putPublicMedia } from "@/lib/storage";
import { generateContentMediaPath, generateContentCoverPath } from "@/lib/content-media";

const MAX_CONTENT_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "admin") {
    return null;
  }
  return session;
}

export async function POST(request: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const purpose = formData.get("purpose") ?? "inline"; // "inline" | "cover"

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (file.size > MAX_CONTENT_IMAGE_BYTES) {
    return NextResponse.json(
      { error: `File exceeds ${MAX_CONTENT_IMAGE_BYTES / (1024 * 1024)} MB limit` },
      { status: 400 },
    );
  }

  if (file.size < 12) {
    return NextResponse.json({ error: "File too small" }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const validation = validateImageSignature(bytes);

  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const storagePath =
    purpose === "cover"
      ? generateContentCoverPath(validation.ext)
      : generateContentMediaPath(validation.ext);

  try {
    const result = await putPublicMedia(storagePath, bytes, validation.mime);
    return NextResponse.json({ url: result.url, pathname: result.pathname });
  } catch (error) {
    console.error("[upload-content-media]", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
