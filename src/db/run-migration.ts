/**
 * Migration script - runs all pending SQL alterations directly via Neon HTTP.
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
      console.log(`  ⚠ ${label} - skipped (already exists)`);
    } else {
      console.error(`  ✗ ${label} - FAILED: ${msg}`);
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

  // 5. Delivery item type enum and delivery items table
  await run(
    "Create delivery_item_type enum",
    `DO $$ BEGIN
      CREATE TYPE "public"."delivery_item_type" AS ENUM('link', 'note', 'file');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;`
  );
  await run(
    "Ensure file value exists in delivery_item_type enum",
    `ALTER TYPE "public"."delivery_item_type" ADD VALUE IF NOT EXISTS 'file'`
  );
  await run(
    "Create booking_delivery_item table",
    `CREATE TABLE IF NOT EXISTS "booking_delivery_item" (
      "id" text PRIMARY KEY NOT NULL,
      "booking_id" text NOT NULL REFERENCES "booking"("id") ON DELETE CASCADE,
      "type" "delivery_item_type" NOT NULL DEFAULT 'link',
      "label" text NOT NULL,
      "value" text NOT NULL,
      "original_filename" text,
      "size_bytes" integer,
      "storage_provider" text,
      "sort_order" integer NOT NULL DEFAULT 0,
      "created_at" timestamp NOT NULL DEFAULT now()
    )`
  );
  await run(
    "Add original_filename column to booking_delivery_item if missing",
    `ALTER TABLE "booking_delivery_item" ADD COLUMN IF NOT EXISTS "original_filename" text`
  );
  await run(
    "Add size_bytes column to booking_delivery_item if missing",
    `ALTER TABLE "booking_delivery_item" ADD COLUMN IF NOT EXISTS "size_bytes" integer`
  );
  await run(
    "Add storage_provider column to booking_delivery_item if missing",
    `ALTER TABLE "booking_delivery_item" ADD COLUMN IF NOT EXISTS "storage_provider" text`
  );
  await run(
    "Create booking_delivery_item_booking_id_idx index",
    `CREATE INDEX IF NOT EXISTS "booking_delivery_item_booking_id_idx" ON "booking_delivery_item" ("booking_id")`
  );

  // 7. Project media columns
  await run(
    "Add project updated_at column",
    `ALTER TABLE "project" ADD COLUMN IF NOT EXISTS "updated_at" timestamp NOT NULL DEFAULT now()`
  );
  await run(
    "Add media_key column to project",
    `ALTER TABLE "project" ADD COLUMN IF NOT EXISTS "media_key" text`
  );
  await run(
    "Add media_provider column to project",
    `ALTER TABLE "project" ADD COLUMN IF NOT EXISTS "media_provider" text DEFAULT 'vercel'`
  );

  // 8. Aayushxverse content CMS
  await run("Create resource_category enum", `DO $$ BEGIN CREATE TYPE "public"."resource_category" AS ENUM('ai-tools', 'web-dev', 'dev-setup', 'productivity'); EXCEPTION WHEN duplicate_object THEN null; END $$;`);
  await run("Create notes_category enum", `DO $$ BEGIN CREATE TYPE "public"."notes_category" AS ENUM('viva-prep', 'full-stack', 'college-srs', 'interview'); EXCEPTION WHEN duplicate_object THEN null; END $$;`);
  await run("Create post_category enum", `DO $$ BEGIN CREATE TYPE "public"."post_category" AS ENUM('web-development', 'career', 'student-life', 'ai-tools', 'project-guides'); EXCEPTION WHEN duplicate_object THEN null; END $$;`);
  await run("Create resource table", `CREATE TABLE IF NOT EXISTS "resource" ("id" text PRIMARY KEY NOT NULL, "slug" text NOT NULL UNIQUE, "title" text NOT NULL, "description" text NOT NULL, "category" "resource_category" NOT NULL, "video_url" text, "read_time" text NOT NULL DEFAULT '5 min', "tags" text[] NOT NULL DEFAULT '{}', "content_markdown" text NOT NULL, "is_published" boolean NOT NULL DEFAULT false, "created_at" timestamp NOT NULL DEFAULT now(), "updated_at" timestamp NOT NULL DEFAULT now())`);
  await run("Create note table", `CREATE TABLE IF NOT EXISTS "note" ("id" text PRIMARY KEY NOT NULL, "slug" text NOT NULL UNIQUE, "title" text NOT NULL, "description" text NOT NULL, "category" "notes_category" NOT NULL, "download_url" text, "content_markdown" text NOT NULL, "is_published" boolean NOT NULL DEFAULT false, "created_at" timestamp NOT NULL DEFAULT now(), "updated_at" timestamp NOT NULL DEFAULT now())`);
  await run("Create post table", `CREATE TABLE IF NOT EXISTS "post" ("id" text PRIMARY KEY NOT NULL, "slug" text NOT NULL UNIQUE, "title" text NOT NULL, "excerpt" text NOT NULL, "content_markdown" text NOT NULL, "category" "post_category" NOT NULL, "tags" text[] NOT NULL DEFAULT '{}', "cover_image_url" text, "seo_title" text, "seo_description" text, "is_published" boolean NOT NULL DEFAULT false, "published_at" timestamp, "created_at" timestamp NOT NULL DEFAULT now(), "updated_at" timestamp NOT NULL DEFAULT now())`);
  await run("Create resource publish index", `CREATE INDEX IF NOT EXISTS "resource_published_created_idx" ON "resource" ("is_published", "created_at")`);
  await run("Create note publish index", `CREATE INDEX IF NOT EXISTS "note_published_created_idx" ON "note" ("is_published", "created_at")`);
  await run("Create post publish index", `CREATE INDEX IF NOT EXISTS "post_published_created_idx" ON "post" ("is_published", "created_at")`);
  await run("Add SEO title to resource", `ALTER TABLE "resource" ADD COLUMN IF NOT EXISTS "seo_title" text`);
  await run("Add SEO description to resource", `ALTER TABLE "resource" ADD COLUMN IF NOT EXISTS "seo_description" text`);
  await run("Add SEO title to note", `ALTER TABLE "note" ADD COLUMN IF NOT EXISTS "seo_title" text`);
  await run("Add SEO description to note", `ALTER TABLE "note" ADD COLUMN IF NOT EXISTS "seo_description" text`);

  console.log("\n✅ All migrations complete!");
}

migrate().catch((err) => {
  console.error("\n❌ Migration failed:", err);
  process.exit(1);
});
