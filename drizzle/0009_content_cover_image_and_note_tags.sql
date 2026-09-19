-- Add cover_image_url to the resource table
ALTER TABLE "resource" ADD COLUMN IF NOT EXISTS "cover_image_url" text;

-- Add cover_image_url to the note table
ALTER TABLE "note" ADD COLUMN IF NOT EXISTS "cover_image_url" text;

-- Add tags to the note table (same shape as resource.tags)
ALTER TABLE "note" ADD COLUMN IF NOT EXISTS "tags" text[] NOT NULL DEFAULT '{}';
