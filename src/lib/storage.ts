import "server-only";
import { del, get } from "@vercel/blob";
import fs from "fs";
import path from "path";
import { Readable } from "stream";

export type PrivateDeliveryObject = {
  stream: ReadableStream<Uint8Array>;
  contentType: string;
  size: number;
};

const LOCAL_STORAGE_DIR = path.join(process.cwd(), ".local_storage");

/** Server module that manages Vercel Blob and local development storage for delivery files. */
export async function getPrivateDeliveryObject(key: string): Promise<PrivateDeliveryObject | null> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const result = await get(key, { access: "private" });
      if (result && result.statusCode === 200 && result.stream) {
        return { stream: result.stream, contentType: result.blob.contentType, size: result.blob.size };
      }
    } catch (err) {
      console.warn("[storage] Vercel Blob fetch failed, checking local storage:", err);
    }
  }

  // Local filesystem fallback for development
  const sanitizedKey = key.replace(/\.\./g, "");
  const localFilePath = path.join(LOCAL_STORAGE_DIR, sanitizedKey);
  if (fs.existsSync(localFilePath)) {
    const stats = fs.statSync(localFilePath);
    const nodeStream = fs.createReadStream(localFilePath);
    const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;
    return {
      stream: webStream,
      contentType: "application/zip",
      size: stats.size,
    };
  }

  return null;
}

export async function deletePrivateDeliveryObject(key: string): Promise<void> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      await del(key);
    } catch (err) {
      console.warn("[storage] Vercel Blob delete failed:", err);
    }
  }

  const sanitizedKey = key.replace(/\.\./g, "");
  const localFilePath = path.join(LOCAL_STORAGE_DIR, sanitizedKey);
  if (fs.existsSync(localFilePath)) {
    try {
      await fs.promises.unlink(localFilePath);
    } catch {
      // ignore
    }
  }
}