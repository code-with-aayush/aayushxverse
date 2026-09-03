ALTER TABLE "project" ADD COLUMN IF NOT EXISTS "media_key" text;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN IF NOT EXISTS "media_provider" text DEFAULT 'vercel';
