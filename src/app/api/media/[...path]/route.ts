import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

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
  const relativePath = segments.join("/").replace(/\.\./g, "");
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
