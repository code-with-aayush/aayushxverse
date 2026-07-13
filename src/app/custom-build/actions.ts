"use server";

import { customBuildSchema } from "@/lib/validators";
import { onContactCreated } from "@/lib/notify";
import { getClientIp, rateLimit } from "@/lib/ratelimit";

export type CustomRequestResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function submitCustomRequest(formData: FormData): Promise<CustomRequestResult> {
  // 1. Honeypot check
  const honeypot = formData.get("confirm_email");
  if (honeypot && honeypot.toString().length > 0) {
    return { ok: false, error: "Spam detected." };
  }

  // 2. Rate limit check (5 requests/IP/hour)
  const ip = await getClientIp();
  const limitRes = await rateLimit(ip, 5, 3600, "custom-build");
  if (!limitRes.success) {
    return {
      ok: false,
      error: "Too many custom request submissions. Please wait before submitting again.",
    };
  }

  // 3. Validation
  const parsed = customBuildSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    domain: formData.get("domain"),
    builtBefore: formData.get("builtBefore"),
    project: formData.get("project"),
    projectIdea: formData.get("projectIdea"),
    requirements: formData.get("requirements"),
    deadline: formData.get("deadline"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString() ?? "_";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }

  // Compile individual fields into a beautifully formatted structured message string
  const messageText = `Domain: ${parsed.data.domain}
Built project before?: ${parsed.data.builtBefore}
Project: ${parsed.data.project}
Project Idea: ${parsed.data.projectIdea}
Other Requirements: ${parsed.data.requirements || "None"}
Deadline: ${parsed.data.deadline}`;

  await onContactCreated({
    name: parsed.data.name,
    email: parsed.data.email,
    message: messageText,
    createdAt: new Date(),
  });
  return { ok: true };
}
