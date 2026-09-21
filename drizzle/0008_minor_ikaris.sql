CREATE TYPE "public"."post_category" AS ENUM('web-development', 'career', 'student-life', 'ai-tools', 'project-guides');--> statement-breakpoint
CREATE TABLE "post" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"excerpt" text NOT NULL,
	"content_markdown" text NOT NULL,
	"category" "post_category" NOT NULL,
	"tags" text[] DEFAULT '{}' NOT NULL,
	"cover_image_url" text,
	"seo_title" text,
	"seo_description" text,
	"is_published" boolean DEFAULT false NOT NULL,
	"published_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "post_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "resource" ALTER COLUMN "tags" SET DEFAULT '{}';--> statement-breakpoint
CREATE INDEX "post_published_created_idx" ON "post" USING btree ("is_published","created_at");--> statement-breakpoint
CREATE INDEX "note_published_created_idx" ON "note" USING btree ("is_published","created_at");--> statement-breakpoint
CREATE INDEX "resource_published_created_idx" ON "resource" USING btree ("is_published","created_at");