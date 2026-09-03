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

/** Public media storage for project images and animated GIFs */
export async function putPublicMedia(
  pathname: string,
  body: Buffer | Uint8Array,
  contentType: string
): Promise<{ url: string; pathname: string }> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const payload = Buffer.isBuffer(body) ? body : Buffer.from(body);
    const blob = await put(pathname, payload, {
      access: "public",
      contentType,
      addRandomSuffix: false,
    });
    return { url: blob.url, pathname: blob.pathname };
  }

  // Local filesystem fallback for dev
  const sanitizedPath = pathname.replace(/\.\./g, "");
  const localFilePath = path.join(LOCAL_STORAGE_DIR, sanitizedPath);
  fs.mkdirSync(path.dirname(localFilePath), { recursive: true });
  fs.writeFileSync(localFilePath, Buffer.from(body));

  return {
    url: `/api/media/${sanitizedPath}`,
    pathname: sanitizedPath,
  };
}

export async function deletePublicMedia(keyOrUrl: string): Promise<void> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      await del(keyOrUrl);
    } catch (err) {
      console.warn("[storage] Vercel Blob public media delete failed:", err);
    }
  }

  // Also clean local file if exists
  const sanitized = keyOrUrl.replace(/^https?:\/\/[^/]+\/api\/media\//, "").replace(/\.\./g, "");
  const localFilePath = path.join(LOCAL_STORAGE_DIR, sanitized);
  if (fs.existsSync(localFilePath)) {
    try {
      await fs.promises.unlink(localFilePath);
    } catch {
      // ignore
    }
  }
}

export function getPublicMediaUrl(mediaKey: string, mediaUrl?: string | null): string {
  if (mediaUrl) return mediaUrl;
  if (mediaKey.startsWith("http://") || mediaKey.startsWith("https://")) {
    return mediaKey;
  }
  return `/api/media/${mediaKey.replace(/\.\./g, "")}`;
}