import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import {
  isSafeContentCoverKey,
  isSafeContentMediaKey,
  isSafeProjectMediaKey,
} from "@/lib/uploads";

const LOCAL_STORAGE_DIR = path.join(process.cwd(), ".local_storage");

const MIME_MAP: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

export async function GET(
  _request: Request,
  props: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await props.params;
  const relativePath = segments.join("/");

  // This proxy is only for public image namespaces. Never let it read private
  // delivery objects such as delivery/{bookingId}/{fileId}.zip.
  if (
    !isSafeProjectMediaKey(relativePath) &&
    !isSafeContentMediaKey(relativePath) &&
    !isSafeContentCoverKey(relativePath)
  ) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { get } = await import("@vercel/blob");
      const result = await get(relativePath, { access: "private" });
      if (result && result.statusCode === 200 && result.stream) {
        const ext = path.extname(relativePath).slice(1).toLowerCase();
        const contentType = result.blob.contentType || MIME_MAP[ext] || "application/octet-stream";
        return new NextResponse(result.stream, {
          headers: {
            "Content-Type": contentType,
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    } catch (err) {
      console.warn("[media-route] Vercel Blob get failed:", err);
    }
  }

  const filePath = path.join(LOCAL_STORAGE_DIR, relativePath);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const ext = path.extname(filePath).slice(1).toLowerCase();
  const contentType = MIME_MAP[ext] || "application/octet-stream";
  const fileBuffer = fs.readFileSync(filePath);

  return new NextResponse(fileBuffer, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
