import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  pgEnum,
  primaryKey,
  uniqueIndex,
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
  "pending",        // just booked, awaiting your build
  "building",       // you started work
  "demo_ready",     // you sent a demo URL
  "awaiting_payment",// buyer is in Razorpay checkout
  "paid",           // payment captured
  "delivered",      // you marked the source code delivered
  "cancelled",      // terminal: buyer ghosted or you cancelled
  "awaiting_security_payment", // unpaid security deposit booking
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "not_required",   // default for pending/building/demo_ready
  "pending",        // Razorpay order created, awaiting payment.captured
  "paid",
  "failed",
  "refunded",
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
  price: text("price").notNull(), // e.g. "Starts ₹1,600" - keep string to match current UI
  priceAmountPaise: integer("price_amount_paise").notNull().default(0),
  problem: text("problem").notNull(),
  features: text("features").array().notNull(),
  tech: text("tech").array().notNull(),
  interviewNote: text("interview_note").notNull(),
  status: projectStatusEnum("status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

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
    status: bookingStatusEnum("status").notNull().default("pending"),
    demoUrl: text("demo_url"),
    demoSentAt: timestamp("demo_sent_at", { mode: "date" }),
    demoApprovedAt: timestamp("demo_approved_at", { mode: "date" }),
    paymentStatus: paymentStatusEnum("payment_status")
      .notNull()
      .default("not_required"),
    totalAmount: integer("total_amount"), // paise (Razorpay uses smallest unit)
    razorpayOrderId: text("razorpay_order_id"),
    razorpayPaymentId: text("razorpay_payment_id"),
    notes: text("notes"),
    bookingType: text("booking_type").notNull().default("standard"), // 'standard' or 'security'
    securityPaid: boolean("security_paid").notNull().default(false),
    securityAmount: integer("security_amount").notNull().default(0), // paise (e.g. 19900)
    securityRazorpayOrderId: text("security_razorpay_order_id"),
    securityRazorpayPaymentId: text("security_razorpay_payment_id"),
    deliveryDays: integer("delivery_days").notNull().default(6), // 2, 4, 6
    deliveryFee: integer("delivery_fee").notNull().default(0), // paise
    discountAppliedPercent: integer("discount_applied_percent").notNull().default(0), // 15
    couponCode: text("coupon_code"),
    couponDiscountPercent: integer("coupon_discount_percent").notNull().default(0), // e.g. 15
    buyerName: text("buyer_name"),
    supportPlan: text("support_plan").notNull().default("complete"), // 'basic' | 'complete' | 'complete_call'
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (booking) => [
    uniqueIndex("booking_razorpay_order_id_unique").on(booking.razorpayOrderId),
    uniqueIndex("booking_razorpay_payment_id_unique").on(booking.razorpayPaymentId),
  ]
);

export const coupons = pgTable("coupon", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  code: text("code").notNull().unique(),
  discountPercent: integer("discount_percent").notNull(),
  minProjects: integer("min_projects").notNull().default(2),
  active: boolean("active").notNull().default(true),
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

// Type exports for use across the app
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
export type User = typeof users.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type NewReview = typeof reviews.$inferInsert;
export type Coupon = typeof coupons.$inferSelect;
export type NewCoupon = typeof coupons.$inferInsert;
