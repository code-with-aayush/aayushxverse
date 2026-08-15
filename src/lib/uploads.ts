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