import "server-only";

export const MAX_DELIVERY_ZIP_BYTES = 300 * 1024 * 1024;

export function isSafeDeliveryStorageKey(value: string, bookingId: string) {
  return /^delivery\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.zip$/.test(value)
    && value.startsWith("delivery/" + bookingId + "/");
}

export function normalizeDisplayFilename(value: string) {
  const normalized = value.replace(/[\\/\u0000-\u001f\u007f]/g, "_").trim();
  return normalized.slice(0, 150) || "source-code.zip";
}

export function isZipSignature(bytes: Uint8Array) {
  if (bytes.length < 4) return false;
  const signature = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  return signature === "PK\u0003\u0004" || signature === "PK\u0005\u0006" || signature === "PK\u0007\u0008";
}

export function isSafeHttpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export const MAX_PROJECT_MEDIA_BYTES = 5 * 1024 * 1024; // 5 MB

export type ValidatedImage =
  | { valid: true; ext: "png" | "jpg" | "webp" | "gif"; mime: string }
  | { valid: false; error: string };

export function validateImageSignature(bytes: Uint8Array): ValidatedImage {
  if (bytes.length < 12) {
    return { valid: false, error: "File too small to be a valid image." };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { valid: true, ext: "png", mime: "image/png" };
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { valid: true, ext: "jpg", mime: "image/jpeg" };
  }

  // GIF: GIF87a or GIF89a (47 49 46 38 37/39 61)
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return { valid: true, ext: "gif", mime: "image/gif" };
  }

  // WebP: RIFF at 0..3 and WEBP at 8..11
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { valid: true, ext: "webp", mime: "image/webp" };
  }

  return { valid: false, error: "Unsupported image format. Only PNG, JPEG, WebP, and GIF are permitted." };
}

export function isSafeProjectMediaKey(key: string): boolean {
  return /^projects\/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif)$/.test(key);
}

export function generateProjectMediaPath(extension: string): string {
  const cleanExt = extension.toLowerCase().replace(/[^a-z0-9]/g, "");
  return `projects/${crypto.randomUUID()}.${cleanExt}`;
}

export * from "./content-media";