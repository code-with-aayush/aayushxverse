// d:/Freelance Projects/clg projects/catalog/src/app/api/health/route.ts
import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";

export const dynamic = "force-dynamic";

/**
 * Health check & Neon keep-alive route.
 * Ping this endpoint every 4 minutes (e.g. via UptimeRobot or Cron)
 * to keep Neon's serverless compute warm 24/7.
 */
export async function GET() {
  const start = Date.now();
  try {
    await db.execute(sql`SELECT 1`);
    const latencyMs = Date.now() - start;

    return NextResponse.json({
      status: "ok",
      database: "connected",
      latencyMs,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    const latencyMs = Date.now() - start;
    return NextResponse.json(
      {
        status: "degraded",
        database: "unreachable",
        latencyMs,
        error: err instanceof Error ? err.message : "Database connection failed",
      },
      { status: 503 },
    );
  }
}
