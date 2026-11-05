import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  pgEnum,
  primaryKey,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";

// ============================================================
// Enums
// ============================================================

export const projectCategoryEnum = pgEnum("project_category", [
  "agri",
  "realestate",
  "health",
  "finance",
  "legal",
]);

export const projectStatusEnum = pgEnum("project_status", [
  "active",
  "paused",
  "archived",
]);

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);

export const bookingStatusEnum = pgEnum("booking_status", [
  "confirmation_pending", // awaiting admin approval before slot is confirmed
  "pending",              // admin confirmed - awaiting build start
  "building",             // build in progress
  "demo_ready",           // demo URL sent to buyer
  "awaiting_payment",     // buyer is in Razorpay checkout
  "paid",                 // payment captured
  "delivered",            // source code delivered
  "cancelled",            // terminal: rejected or cancelled
  "awaiting_security_payment", // unpaid security deposit booking
]);

export const deliveryItemTypeEnum = pgEnum("delivery_item_type", ["link", "note", "file"]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "not_required",
  "pending",
  "paid",
  "failed",
  "refunded",
]);

export const resourceCategoryEnum = pgEnum("resource_category", [
  "ai-tools",
  "web-dev",
  "dev-setup",
  "productivity",
]);

export const notesCategoryEnum = pgEnum("notes_category", [
  "viva-prep",
  "full-stack",
  "college-srs",
  "interview",
]);

export const postCategoryEnum = pgEnum("post_category", [
  "web-development",
  "career",
  "student-life",
  "ai-tools",
  "project-guides",
]);

// ============================================================
// NextAuth tables (DrizzleAdapter expects these exact shapes)
// ============================================================

export const users = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
  phone: text("phone"),
  college: text("college"),
  year: text("year"),
  branch: text("branch"),
  role: userRoleEnum("role").notNull().default("user"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const accounts = pgTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
);

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })]
);

// ============================================================
// Domain tables
// ============================================================

export const projects = pgTable("project", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  category: projectCategoryEnum("category").notNull(),
  price: text("price").notNull(),
  priceAmountPaise: integer("price_amount_paise").notNull().default(0),
  problem: text("problem").notNull(),
  features: text("features").array().notNull(),
  tech: text("tech").array().notNull(),
  interviewNote: text("interview_note").notNull(),
  status: projectStatusEnum("status").notNull().default("active"),
  projectType: text("project_type").notNull().default("mini"), // 'mini' | 'major'
  maxSlots: integer("max_slots"), // null = unlimited
  // Reserved for the later project-media feature; already present in the existing uncommitted migration.
  mediaUrl: text("media_url"),
  mediaKey: text("media_key"),
  mediaProvider: text("media_provider").default("vercel"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Public learning content. It stays independent from commerce so publishing
// a guide, note, or article never affects bookings, payments, or delivery.
export const resources = pgTable(
  "resource",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    category: resourceCategoryEnum("category").notNull(),
    videoUrl: text("video_url"),
    coverImageUrl: text("cover_image_url"),
    readTime: text("read_time").notNull().default("5 min"),
    tags: text("tags").array().notNull().default([]),
    contentMarkdown: text("content_markdown").notNull(),
    isPublished: boolean("is_published").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (resource) => [index("resource_published_created_idx").on(resource.isPublished, resource.createdAt)]
);

export const notes = pgTable(
  "note",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    category: notesCategoryEnum("category").notNull(),
    downloadUrl: text("download_url"),
    coverImageUrl: text("cover_image_url"),
    tags: text("tags").array().notNull().default([]),
    contentMarkdown: text("content_markdown").notNull(),
    isPublished: boolean("is_published").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (note) => [index("note_published_created_idx").on(note.isPublished, note.createdAt)]
);

export const posts = pgTable(
  "post",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull(),
    contentMarkdown: text("content_markdown").notNull(),
    category: postCategoryEnum("category").notNull(),
    tags: text("tags").array().notNull().default([]),
    coverImageUrl: text("cover_image_url"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    isPublished: boolean("is_published").notNull().default(false),
    publishedAt: timestamp("published_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (post) => [index("post_published_created_idx").on(post.isPublished, post.createdAt)]
);

export const bookings = pgTable(
  "booking",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "restrict" }),
    status: bookingStatusEnum("status").notNull().default("confirmation_pending"),
    demoUrl: text("demo_url"),
    demoSentAt: timestamp("demo_sent_at", { mode: "date" }),
    demoApprovedAt: timestamp("demo_approved_at", { mode: "date" }),
    paymentStatus: paymentStatusEnum("payment_status")
      .notNull()
      .default("not_required"),
    totalAmount: integer("total_amount"),
    razorpayOrderId: text("razorpay_order_id"),
    razorpayPaymentId: text("razorpay_payment_id"),
    notes: text("notes"),
    bookingType: text("booking_type").notNull().default("standard"),
    securityPaid: boolean("security_paid").notNull().default(false),
    securityAmount: integer("security_amount").notNull().default(0),
    securityRazorpayOrderId: text("security_razorpay_order_id"),
    securityRazorpayPaymentId: text("security_razorpay_payment_id"),
    deliveryDays: integer("delivery_days").notNull().default(6),
    deliveryFee: integer("delivery_fee").notNull().default(0),
    discountAppliedPercent: integer("discount_applied_percent").notNull().default(0),
    couponCode: text("coupon_code"),
    couponDiscountPercent: integer("coupon_discount_percent").notNull().default(0),
    buyerName: text("buyer_name"),
    supportPlan: text("support_plan").notNull().default("complete"),
    upiId: text("upi_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (booking) => [
    uniqueIndex("booking_razorpay_order_id_unique").on(booking.razorpayOrderId),
    uniqueIndex("booking_razorpay_payment_id_unique").on(booking.razorpayPaymentId),
  ]
);

export const bookingDeliveryItems = pgTable(
  "booking_delivery_item",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    bookingId: text("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
    type: deliveryItemTypeEnum("type").notNull().default("link"),
    label: text("label").notNull(),
    // HTTPS URL for link, sanitized text for note, private object key for file.
    value: text("value").notNull(),
    originalFilename: text("original_filename"),
    sizeBytes: integer("size_bytes"),
    storageProvider: text("storage_provider"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (item) => [index("booking_delivery_item_booking_id_idx").on(item.bookingId)]
);
export const coupons = pgTable("coupon", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  code: text("code").notNull().unique(),
  discountPercent: integer("discount_percent").notNull(),
  minProjects: integer("min_projects").notNull().default(2),
  active: boolean("active").notNull().default(true),
  maxUsages: integer("max_usages"),      // null = unlimited
  usageCount: integer("usage_count").notNull().default(0),
  expiresAt: timestamp("expires_at", { mode: "date" }), // null = never expires
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const contactDms = pgTable("contact_dm", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  source: text("source").notNull().default("web"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reviews = pgTable("review", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  role: text("role").notNull(),
  projectSlug: text("project_slug"),
  stars: integer("stars").notNull().default(5),
  content: text("content").notNull(),
  approved: boolean("approved").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Cart items table for cross-device cart synchronisation
export const cartItems = pgTable("cart_item", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  projectSlug: text("project_slug").notNull(),
  projectName: text("project_name").notNull(),
  package: text("package").notNull().default("complete"),
  addedAt: timestamp("added_at").notNull().defaultNow(),
});

// Type exports
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
export type User = typeof users.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type NewReview = typeof reviews.$inferInsert;
export type Coupon = typeof coupons.$inferSelect;
export type NewCoupon = typeof coupons.$inferInsert;
export type CartItem = typeof cartItems.$inferSelect;
export type BookingDeliveryItem = typeof bookingDeliveryItems.$inferSelect;
export type NewBookingDeliveryItem = typeof bookingDeliveryItems.$inferInsert;
export type NewCartItem = typeof cartItems.$inferInsert;
export type Resource = typeof resources.$inferSelect;
export type NewResource = typeof resources.$inferInsert;
export type Note = typeof notes.$inferSelect;
export type NewNote = typeof notes.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;

export const globalSettings = pgTable("global_setting", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type GlobalSetting = typeof globalSettings.$inferSelect;
