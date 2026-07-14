/**
 * Migration script — runs all pending SQL alterations directly via Neon HTTP.
 * Safe to run multiple times (each statement is guarded by IF NOT EXISTS / try-catch).
 * 
 * Usage: npx tsx src/db/run-migration.ts
 */

import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL env variable is required");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

async function run(label: string, query: string) {
  try {
    await sql.query(query);
    console.log(`  ✓ ${label}`);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (
      msg.includes("already exists") ||
      msg.includes("duplicate")
    ) {
      console.log(`  ⚠ ${label} — skipped (already exists)`);
    } else {
      console.error(`  ✗ ${label} — FAILED: ${msg}`);
      throw e;
    }
  }
}


async function migrate() {
  console.log("Running migrations...\n");

  // 1. New booking status enum value
  await run(
    "Add confirmation_pending to booking_status enum",
    `ALTER TYPE "public"."booking_status" ADD VALUE IF NOT EXISTS 'confirmation_pending' BEFORE 'pending'`
  );

  // 2. Projects table new columns
  await run(
    "Add project_type column to project",
    `ALTER TABLE "project" ADD COLUMN IF NOT EXISTS "project_type" text NOT NULL DEFAULT 'mini'`
  );
  await run(
    "Add max_slots column to project",
    `ALTER TABLE "project" ADD COLUMN IF NOT EXISTS "max_slots" integer`
  );

  // 3. Coupons table new columns
  await run(
    "Add max_usages column to coupon",
    `ALTER TABLE "coupon" ADD COLUMN IF NOT EXISTS "max_usages" integer`
  );
  await run(
    "Add usage_count column to coupon",
    `ALTER TABLE "coupon" ADD COLUMN IF NOT EXISTS "usage_count" integer NOT NULL DEFAULT 0`
  );
  await run(
    "Add expires_at column to coupon",
    `ALTER TABLE "coupon" ADD COLUMN IF NOT EXISTS "expires_at" timestamp`
  );

  // 4. Cart items table
  await run(
    "Create cart_item table",
    `CREATE TABLE IF NOT EXISTS "cart_item" (
      "id" text PRIMARY KEY NOT NULL,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "project_id" text NOT NULL REFERENCES "project"("id") ON DELETE CASCADE,
      "project_slug" text NOT NULL,
      "project_name" text NOT NULL,
      "package" text NOT NULL DEFAULT 'complete',
      "added_at" timestamp NOT NULL DEFAULT now()
    )`
  );

  console.log("\n✅ All migrations complete!");
}

migrate().catch((err) => {
  console.error("\n❌ Migration failed:", err);
  process.exit(1);
});
