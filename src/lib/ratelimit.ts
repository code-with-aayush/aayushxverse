// src/lib/ratelimit.ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { env } from "./env";
import { headers } from "next/headers";

const memoryStore = new Map<string, { count: number; resetAt: number }>();

const isBuild = process.env.NEXT_PHASE === "phase-production-build";
const isProd = process.env.NODE_ENV === "production" && !isBuild;

// Surface a clear runtime warning if we're in production without Upstash.
// The in-memory store is per-instance and does NOT survive cold starts,
// horizontal scaling, or serverless invocations — relying on it in prod
// means anyone can spam booking/admin endpoints until a single warm
// instance happens to have them in its map. This log is the tripwire.
if (isProd && (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN)) {
  console.warn(
    "[ratelimit] UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are not set. " +
      "Falling back to an in-process Map — rate limits WILL reset on every cold start " +
      "and WILL NOT be shared across Vercel serverless instances. " +
      "Create a free Upstash Redis database and set both vars in your Vercel project before going live."
  );
}

function getMemoryRatelimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const record = memoryStore.get(key);

  if (!record || now > record.resetAt) {
    memoryStore.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, limit, remaining: limit - 1, reset: now + windowMs };
  }

  if (record.count >= limit) {
    return { success: false, limit, remaining: 0, reset: record.resetAt };
  }

  record.count += 1;
  return { success: true, limit, remaining: limit - record.count, reset: record.resetAt };
}

const upstashInstances = new Map<string, Ratelimit>();

export async function rateLimit(
  ip: string,
  limit: number,
  windowSeconds: number,
  prefix: string = "ratelimit"
): Promise<{ success: boolean; limit: number; remaining: number; reset: number }> {
  if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) {
    const configKey = `${prefix}_${limit}_${windowSeconds}`;
    let ratelimit = upstashInstances.get(configKey);
    if (!ratelimit) {
      const redis = new Redis({
        url: env.UPSTASH_REDIS_REST_URL,
        token: env.UPSTASH_REDIS_REST_TOKEN,
      });
      ratelimit = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
        analytics: true,
        prefix,
      });
      upstashInstances.set(configKey, ratelimit);
    }
    
    const result = await ratelimit.limit(ip);
    return {
      success: result.success,
      limit: result.limit,
      remaining: result.remaining,
      reset: result.reset,
    };
  }

  const memoryKey = `${prefix}:${ip}:${limit}:${windowSeconds}`;
  return getMemoryRatelimit(memoryKey, limit, windowSeconds * 1000);
}

export async function getClientIp(): Promise<string> {
  const reqHeaders = await headers();
  const forwardedFor = reqHeaders.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }
  return reqHeaders.get("x-real-ip") || "127.0.0.1";
}
