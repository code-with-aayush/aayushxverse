import "server-only";

/**
 * Path format for content media: content/{uuid}.{ext}
 * Cover images: content/covers/{uuid}.{ext}
 * Download files: content/downloads/{uuid}.{ext}
 */

const CONTENT_MEDIA_PATTERN = /^content\/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif)$/;
const CONTENT_COVER_PATTERN = /^content\/covers\/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif)$/;
const CONTENT_DOWNLOAD_PATTERN = /^content\/downloads\/[0-9a-f-]{36}\.(pdf|zip)$/;

export function isSafeContentMediaKey(key: string): boolean {
  return CONTENT_MEDIA_PATTERN.test(key);
}

export function isSafeContentCoverKey(key: string): boolean {
  return CONTENT_COVER_PATTERN.test(key);
}

export function isSafeContentDownloadKey(key: string): boolean {
  return CONTENT_DOWNLOAD_PATTERN.test(key);
}

export function generateContentMediaPath(ext: string): string {
  const cleanExt = ext.toLowerCase().replace(/[^a-z0-9]/g, "");
  return `content/${crypto.randomUUID()}.${cleanExt}`;
}

export function generateContentCoverPath(ext: string): string {
  const cleanExt = ext.toLowerCase().replace(/[^a-z0-9]/g, "");
  return `content/covers/${crypto.randomUUID()}.${cleanExt}`;
}

export function generateContentDownloadPath(ext: string): string {
  const cleanExt = ext.toLowerCase().replace(/[^a-z0-9]/g, "");
  return `content/downloads/${crypto.randomUUID()}.${cleanExt}`;
}
