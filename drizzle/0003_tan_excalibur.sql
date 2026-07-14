ALTER TYPE "public"."booking_status" ADD VALUE 'awaiting_security_payment';--> statement-breakpoint
CREATE TABLE "coupon" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"discount_percent" integer NOT NULL,
	"min_projects" integer DEFAULT 2 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "coupon_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "review" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"role" text NOT NULL,
	"project_slug" text,
	"stars" integer DEFAULT 5 NOT NULL,
	"content" text NOT NULL,
	"approved" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "booking_type" text DEFAULT 'standard' NOT NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "security_paid" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "security_amount" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "security_razorpay_order_id" text;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "security_razorpay_payment_id" text;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "delivery_days" integer DEFAULT 6 NOT NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "delivery_fee" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "discount_applied_percent" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "coupon_code" text;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "coupon_discount_percent" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "buyer_name" text;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "support_plan" text DEFAULT 'complete' NOT NULL;