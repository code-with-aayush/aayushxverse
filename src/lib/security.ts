// src/lib/security.ts

export function stripHtml(str: string): string {
  if (!str) return "";
  return str.replace(/<[^>]*>/g, "");
}

export async function validateRequestSize(req: Request, maxSize: number = 10240): Promise<boolean> {
  const contentLength = req.headers.get("content-length");
  if (contentLength && parseInt(contentLength, 10) > maxSize) {
    return false;
  }
  
  try {
    const clone = req.clone();
    const text = await clone.text();
    if (text.length > maxSize) {
      return false;
    }
  } catch {
    return false;
  }
  
  return true;
}
