// src/lib/env.ts
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(1),
  AUTH_GOOGLE_ID: z.string().min(1),
  AUTH_GOOGLE_SECRET: z.string().min(1),
  RAZORPAY_KEY_ID: z.string().min(1),
  RAZORPAY_KEY_SECRET: z.string().min(1),
  RAZORPAY_WEBHOOK_SECRET: z.string().min(1),
  NEXT_PUBLIC_RAZORPAY_KEY_ID: z.string().min(1),

  // Optional variables
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z.string().optional(),
  ADMIN_NOTIFICATION_EMAIL: z.string().email().optional(),
  GOOGLE_SERVICE_ACCOUNT_KEY: z.string().optional(),
  GOOGLE_SHEET_ID: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.string().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  BLOB_READ_WRITE_TOKEN: z.string().optional(),
});

// During the Next.js production build phase, env vars may not be present yet
// (they are set at runtime on Vercel). We bypass strict checks in that case.
const isBuild = process.env.NEXT_PHASE === "phase-production-build";
const isProd = process.env.NODE_ENV === "production" && !isBuild;

const envData: Record<string, string | undefined> = {
  DATABASE_URL: process.env.DATABASE_URL,
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || (!isProd ? "dev-secret-do-not-use-in-production" : undefined),
  AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID || (!isProd ? "dev-google-id" : undefined),
  AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET || (!isProd ? "dev-google-secret" : undefined),
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || (!isProd ? "dev-rzp-key" : undefined),
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || (!isProd ? "dev-rzp-secret" : undefined),
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET || (!isProd ? "dev-rzp-wh-secret" : undefined),
  NEXT_PUBLIC_RAZORPAY_KEY_ID: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || (!isProd ? "dev-rzp-pub-key" : undefined),

  // Optional ones passed directly
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
  ADMIN_NOTIFICATION_EMAIL: process.env.ADMIN_NOTIFICATION_EMAIL,
  GOOGLE_SERVICE_ACCOUNT_KEY: process.env.GOOGLE_SERVICE_ACCOUNT_KEY,
  GOOGLE_SHEET_ID: process.env.GOOGLE_SHEET_ID,
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
  BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN,
};

const result = envSchema.safeParse(envData);

if (!result.success) {
  const errorMsg = "❌ Invalid environment variables at startup: " + JSON.stringify(result.error.format());
  console.error(errorMsg);
  throw new Error("Invalid environment variables: " + result.error.issues.map(e => `${e.path.join(".")}: ${e.message}`).join(", "));
}

// Production guard: refuse to boot if any required secret is still on a dev default.
// This catches a deploy where Vercel env vars were not set.
const DEV_DEFAULTS = new Set([
  "dev-secret-do-not-use-in-production",
  "dev-google-id",
  "dev-google-secret",
  "dev-rzp-key",
  "dev-rzp-secret",
  "dev-rzp-wh-secret",
  "dev-rzp-pub-key",
]);

if (isProd) {
  const leaked = (Object.keys(result.data) as Array<keyof typeof result.data>)
    .filter((k) => typeof result.data[k] === "string" && DEV_DEFAULTS.has(result.data[k] as string));
  if (leaked.length > 0) {
    throw new Error(
      `Refusing to start in production: required env vars are still on dev defaults: ${leaked.join(", ")}. ` +
      `Set them in your Vercel project settings before deploying.`
    );
  }

  if (!result.data.UPSTASH_REDIS_REST_URL || !result.data.UPSTASH_REDIS_REST_TOKEN) {
    throw new Error(
      "Refusing to start in production: UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are required for shared rate limiting."
    );
  }
}

export const env = result.data;
