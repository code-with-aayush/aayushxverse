CREATE TYPE "public"."delivery_item_type" AS ENUM('link', 'note');--> statement-breakpoint
ALTER TYPE "public"."booking_status" ADD VALUE 'confirmation_pending' BEFORE 'pending';--> statement-breakpoint
CREATE TABLE "booking_delivery_item" (
	"id" text PRIMARY KEY NOT NULL,
	"booking_id" text NOT NULL,
	"type" "delivery_item_type" DEFAULT 'link' NOT NULL,
	"label" text NOT NULL,
	"value" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cart_item" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"project_id" text NOT NULL,
	"project_slug" text NOT NULL,
	"project_name" text NOT NULL,
	"package" text DEFAULT 'complete' NOT NULL,
	"added_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "global_setting" (
	"key" text PRIMARY KEY NOT NULL,
	"value" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "booking" ALTER COLUMN "status" SET DEFAULT 'confirmation_pending';--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "upi_id" text;--> statement-breakpoint
ALTER TABLE "contact_dm" ADD COLUMN "status" text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "coupon" ADD COLUMN "max_usages" integer;--> statement-breakpoint
ALTER TABLE "coupon" ADD COLUMN "usage_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "coupon" ADD COLUMN "expires_at" timestamp;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "project_type" text DEFAULT 'mini' NOT NULL;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "max_slots" integer;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "media_url" text;--> statement-breakpoint
ALTER TABLE "booking_delivery_item" ADD CONSTRAINT "booking_delivery_item_booking_id_booking_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."booking"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cart_item" ADD CONSTRAINT "cart_item_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cart_item" ADD CONSTRAINT "cart_item_project_id_project_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action;