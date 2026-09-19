CREATE TYPE "public"."notes_category" AS ENUM('viva-prep', 'full-stack', 'college-srs', 'interview');--> statement-breakpoint
CREATE TYPE "public"."resource_category" AS ENUM('ai-tools', 'web-dev', 'dev-setup', 'productivity');--> statement-breakpoint
CREATE TABLE "note" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"category" "notes_category" NOT NULL,
	"download_url" text,
	"content_markdown" text NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "note_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "resource" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"category" "resource_category" NOT NULL,
	"video_url" text,
	"read_time" text DEFAULT '5 min' NOT NULL,
	"tags" text[] NOT NULL,
	"content_markdown" text NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "resource_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "media_key" text;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "media_provider" text DEFAULT 'vercel';