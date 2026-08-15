ALTER TYPE "public"."delivery_item_type" ADD VALUE 'file';--> statement-breakpoint
ALTER TABLE "booking_delivery_item" ADD COLUMN "original_filename" text;--> statement-breakpoint
ALTER TABLE "booking_delivery_item" ADD COLUMN "size_bytes" integer;--> statement-breakpoint
ALTER TABLE "booking_delivery_item" ADD COLUMN "storage_provider" text;--> statement-breakpoint
CREATE INDEX "booking_delivery_item_booking_id_idx" ON "booking_delivery_item" USING btree ("booking_id");