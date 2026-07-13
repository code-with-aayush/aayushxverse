# DevProjects Catalog — Product Specification Document (PSD)

> **Project Name:** DevProjects Catalog
> **Live URL:** https://devprojects.co
> **Version:** 0.1.0
> **Last Updated:** 2026-07-13
> **Document Status:** Test-Sprint Authoritative Specification

---

## 0. Purpose of This Document

This is the single authoritative source of truth for a black/grey-box test sprint. It defines:

1. **What the product is**, who uses it, and the business rules that govern it.
2. **Every user-facing surface** (page, modal, form, button) and how it is supposed to behave.
3. **Every server-side entry point** (route handler, server action, webhook) and its contract.
4. **Data model** and the integrity rules that must hold across all paths.
5. **Authorization, rate-limiting, and input-validation policies** in enough detail to write attack-tree test cases.
6. **Edge cases and security vulnerabilities** that the test sprint must explicitly cover.

If a behaviour is not documented here, the test should not assume it; it should be reported as an unknown.

---

## 1. Product Overview

### 1.1 One-line description
A production-grade BTech final-year project catalog where students browse curated, real-world projects, pick a support package, optionally pay a non-refundable ₹199 security deposit for a 15% discount, and pay the remaining amount only after approving a live demo of the built project.

### 1.2 Primary actors

| Actor | Definition | Authentication |
| --- | --- | --- |
| **Visitor (anonymous)** | Anyone hitting the site without a session. | None. |
| **Buyer (logged-in user)** | A Google-OAuth-authenticated user who can browse, book, pay, and view their own dashboard. | NextAuth Google OAuth, JWT session. |
| **Admin** | A user with `role = "admin"` in the `user` table. Can view all bookings, change statuses, manage reviews, manage coupons, view inquiries. | Same as Buyer + role check. |
| **Razorpay** | External payment gateway. Acts as a counterparty on `/api/razorpay/*` endpoints. | HMAC-SHA256 webhook signature. |
| **Google (OAuth)** | Identity provider. | OAuth 2.0. |
| **Google Sheets** | Optional read-side ledger (a copy, not the source of truth). | Service account JWT. |
| **Resend** | Transactional email service. | API key. |
| **Upstash Redis** | Optional rate-limit backing store. | REST token. |

### 1.3 Business goals (in priority order)
1. **Collect qualified student leads** (booking form).
2. **Convert leads into paying customers** via Razorpay, with a "demo first, pay after" trust model.
3. **Allow optional commitment signal** via a small non-refundable security deposit (₹199) that unlocks a 15% discount.
4. **Provide an admin ops console** to track bookings, change statuses, send demo links, manage coupons, and triage inquiries.
5. **Surface social proof** via moderated student testimonials.

### 1.4 Out of scope
- Source-code hosting or delivery automation (admin emails links to a Vercel/GitHub repo manually after `delivered`).
- Multi-currency pricing.
- Buyer-to-buyer messaging.
- Refund processing automation (status is flipped to `cancelled`/`refunded` manually).
- Mobile native apps.

---

## 2. Tech Stack and Architecture

| Layer | Technology |
| --- | --- |
| Framework | **Next.js 16.2.10** (App Router, React 19, Server Components + Server Actions) |
| Language | **TypeScript 5** (`strict` via `tsconfig.json`) |
| Styling | **Tailwind CSS 4** + custom design tokens in `src/app/globals.css` |
| Database | **Neon Postgres (serverless)** via **Drizzle ORM** (`@neondatabase/serverless` HTTP driver) |
| Auth | **NextAuth v5 (beta)** + Drizzle adapter, **Google OAuth**, JWT session strategy |
| Payments | **Razorpay** REST API (orders, fetch order) + Webhooks (HMAC-SHA256) |
| Email | **Resend** transactional API |
| Sheets | **Google Sheets API v4** (append-only ledger) |
| Rate limiting | **Upstash Redis** (sliding-window) with **in-memory `Map` fallback** for dev |
| Validation | **Zod v4** (every form input, with `stripHtml` transforms) |
| Hosting | **Vercel** (auto-deploy on push to `main`) |
| Fonts | `next/font/google` — Space Grotesk, Inter, JetBrains Mono |

### 2.1 Architectural notes that affect testing
- **Neon HTTP driver does not support transactions.** Multi-row writes are sequential `await db.insert(...)` calls. A process crash between inserts can leave partially-applied state. This is an explicit design tradeoff.
- **Two rate-limit backends.** Tests in CI should not assume the same in-memory map persists across runs.
- **No CSRF token.** Server Actions are CSRF-protected by Next.js automatically; route handlers must rely on the session + signature check (no token).
- **No file upload.** `notes` are plain text; demo URLs are admin-typed URLs.
- **Dev fallbacks.** If `RESEND_API_KEY` is missing, emails are silently no-ops. If `GOOGLE_SERVICE_ACCOUNT_KEY` is missing, sheet appends are silently no-ops. Tests must not assume emails or sheet rows were created.

---

## 3. Environment Configuration

### 3.1 Required env vars (production)
| Variable | Purpose | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Neon connection string | `z.string().url()` |
| `NEXTAUTH_SECRET` (or `AUTH_SECRET`) | JWT signing | Min 1 char in schema, but real secrets must be 32+ chars |
| `AUTH_GOOGLE_ID` | Google OAuth client id | |
| `AUTH_GOOGLE_SECRET` | Google OAuth client secret | |
| `RAZORPAY_KEY_ID` | Razorpay key id | |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret | |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook signing secret | |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Same key id, sent to browser | Public-prefixed — must be the publishable key, not the secret. |

### 3.2 Optional env vars
| Variable | Purpose | Default if missing |
| --- | --- | --- |
| `RESEND_API_KEY` | Send transactional email | emails no-op |
| `RESEND_FROM_EMAIL` | From address | `DevProjects <onboarding@resend.dev>` |
| `ADMIN_NOTIFICATION_EMAIL` | Where admin emails go | `aayushxverse@gmail.com` |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | Sheets ledger sync | sheets no-op (with a warning) |
| `GOOGLE_SHEET_ID` | Target Sheet id | sheets no-op |
| `UPSTASH_REDIS_REST_URL` | Rate-limit backing store | falls back to in-memory `Map` |
| `UPSTASH_REDIS_REST_TOKEN` | Rate-limit auth | falls back to in-memory `Map` |

### 3.3 Production guard (hard rule)
`src/lib/env.ts` keeps a `DEV_DEFAULTS` set:
```
"dev-secret-do-not-use-in-production"
"dev-google-id"
"dev-google-secret"
"dev-rzp-key"
"dev-rzp-secret"
"dev-rzp-wh-secret"
"dev-rzp-pub-key"
```
If `NODE_ENV === "production"` and **any** required secret still equals one of these, the app throws `Refusing to start in production: required env vars are still on dev defaults: …`.

### 3.4 Build-time bypass
`NEXT_PHASE === "phase-production-build"` causes strict env checks to relax (Vercel builds may not have all envs at build time). This bypass is **only** active during the build phase, not at runtime.

---

## 4. Data Model (authoritative — `src/db/schema.ts`)

All IDs are `text` (UUIDs generated by `crypto.randomUUID()`). All timestamps are `timestamp` (Postgres) with `defaultNow()`.

### 4.1 Enums

```
project_category  := agri | realestate | health | finance | legal
project_status    := active | paused | archived
user_role         := user | admin
booking_status    := pending | building | demo_ready | awaiting_payment
                  | paid | delivered | cancelled | awaiting_security_payment
payment_status    := not_required | pending | paid | failed | refunded
```

### 4.2 `user` table (NextAuth)
| Column | Type | Notes |
| --- | --- | --- |
| `id` | text PK | UUID |
| `name` | text nullable | |
| `email` | text UNIQUE | |
| `emailVerified` | timestamp nullable | |
| `image` | text nullable | Google avatar URL |
| `phone` | text nullable | Last booking phone |
| `college` | text nullable | Last booking college |
| `year` | text nullable | Last booking year |
| `branch` | text nullable | Last booking branch |
| `role` | `user_role` NOT NULL | Default `user` |
| `created_at` | timestamp NOT NULL | |

### 4.3 NextAuth auxiliary tables (managed by DrizzleAdapter)
- `account` (PK on `provider, providerAccountId`) — Google provider rows.
- `session` (`sessionToken` PK) — present but unused because session strategy is JWT.
- `verificationToken` (PK on `identifier, token`) — present but unused (no email-link flow).

### 4.4 `project` table
| Column | Type | Notes |
| --- | --- | --- |
| `id` | text PK | UUID |
| `slug` | text UNIQUE NOT NULL | URL identifier |
| `name` | text NOT NULL | Display name |
| `tagline` | text NOT NULL | One-liner |
| `category` | `project_category` NOT NULL | |
| `price` | text NOT NULL | e.g. `"Starts ₹1,499"` — kept as string for UI |
| `price_amount_paise` | integer NOT NULL | Default `0`; canonical price in paise |
| `problem` | text NOT NULL | |
| `features` | text[] NOT NULL | |
| `tech` | text[] NOT NULL | |
| `interview_note` | text NOT NULL | |
| `status` | `project_status` NOT NULL | Default `active` |
| `created_at` | timestamp NOT NULL | |

### 4.5 `booking` table
| Column | Type | Notes |
| --- | --- | --- |
| `id` | text PK | UUID |
| `user_id` | text NOT NULL | FK → `user.id` ON DELETE CASCADE |
| `project_id` | text NOT NULL | FK → `project.id` ON DELETE RESTRICT |
| `status` | `booking_status` NOT NULL | Default `pending` |
| `demo_url` | text nullable | Admin-set, must start with `https://` |
| `demo_sent_at` | timestamp nullable | |
| `demo_approved_at` | timestamp nullable | Set when payment verified |
| `payment_status` | `payment_status` NOT NULL | Default `not_required` |
| `total_amount` | integer nullable | Paise |
| `razorpay_order_id` | text UNIQUE nullable | UNIQUE index added in migration 0001 |
| `razorpay_payment_id` | text UNIQUE nullable | UNIQUE index added in migration 0001 |
| `notes` | text nullable | |
| `booking_type` | text NOT NULL | `'standard'` or `'security'` |
| `security_paid` | boolean NOT NULL | Default `false` |
| `security_amount` | integer NOT NULL | Paise, default `0` |
| `security_razorpay_order_id` | text nullable | |
| `security_razorpay_payment_id` | text nullable | |
| `delivery_days` | integer NOT NULL | 2 / 4 / 6, default 6 |
| `delivery_fee` | integer NOT NULL | Paise, default 0 |
| `discount_applied_percent` | integer NOT NULL | Security-booking 15%, default 0 |
| `coupon_code` | text nullable | |
| `coupon_discount_percent` | integer NOT NULL | Default 0 |
| `buyer_name` | text nullable | |
| `support_plan` | text NOT NULL | `'basic'` / `'complete'` / `'complete_call'`, default `'complete'` |
| `created_at` | timestamp NOT NULL | |

### 4.6 `coupon` table
| Column | Type | Notes |
| --- | --- | --- |
| `id` | text PK | UUID |
| `code` | text UNIQUE NOT NULL | Stored uppercase |
| `discount_percent` | integer NOT NULL | 1–100 |
| `min_projects` | integer NOT NULL | Default 2 |
| `active` | boolean NOT NULL | Default `true` |
| `created_at` | timestamp NOT NULL | |

### 4.7 `contact_dm` table
Custom-build and contact-form submissions. Used as a backup to Google Sheets.

### 4.8 `review` table
| Column | Type | Notes |
| --- | --- | --- |
| `id` | text PK | UUID |
| `name` | text NOT NULL | |
| `role` | text NOT NULL | |
| `project_slug` | text nullable | Not currently written |
| `stars` | integer NOT NULL | Default 5 |
| `content` | text NOT NULL | |
| `approved` | boolean NOT NULL | Default `false` — public reviews must be approved |
| `created_at` | timestamp NOT NULL | |

### 4.9 Critical integrity invariants
- A booking is **always** owned by exactly one `user_id`.
- A booking is **always** linked to exactly one `project_id`.
- `security_paid = true` ⇒ `status = 'pending'` and `security_razorpay_order_id IS NOT NULL` (post-success).
- `status = 'paid'` ⇒ `payment_status = 'paid'` and `razorpay_payment_id IS NOT NULL` and `demo_approved_at IS NOT NULL`.
- A unique `razorpay_order_id` cannot be re-used (enforced at DB level via the unique index).
- A unique `razorpay_payment_id` cannot be re-used (enforced at DB level).

---

## 5. Authentication and Authorization

### 5.1 NextAuth flow
- Single provider: **Google**.
- `session.strategy = "jwt"`. No DB session rows.
- `jwt` callback looks up the user's `role` from the `user` table on every login and stores it on the token.
- `session` callback propagates `id` (or `sub`) and `role` to the client session.
- `signIn` page: `/login`.
- Logout: GET `/api/auth/signout` (NextAuth-managed).

### 5.2 Protected routes (middleware)
`src/proxy.ts` runs `auth()` as Next.js middleware with matcher:
```
["/dashboard/:path*", "/admin/:path*", "/book/:path*"]
```
Unauthenticated visitors to these paths are redirected to `/login?callbackUrl=...` by NextAuth.

Note: `src/proxy.ts` is the file Next.js 16 expects for middleware (renamed from `middleware.ts`). Tests should not attempt to read `middleware.ts`.

### 5.3 Authorization matrix
| Resource | Visitor | Buyer | Admin |
| --- | --- | --- | --- |
| `/`, `/#projects`, `/#pricing`, `/projects/[slug]`, `/#custom-build`, `/#feedback`, `/#reviews` | ✅ | ✅ | ✅ |
| `/login` | ✅ | redirect to `callbackUrl` (default `/dashboard`) | redirect to `/dashboard` |
| `/book/[slug]` | redirect to `/login` | ✅ | ✅ |
| `/book/[slug]/pay`, `/book/[slug]/pay-security` | redirect to `/login` | ✅ (own bookings only) | ✅ (own bookings only — admin is also a `user`, so they are subject to the same ownership check) |
| `/cart` | redirect to `/login` | ✅ | ✅ |
| `/cart/pay-security` | redirect to `/login` | ✅ (own bookings only) | ✅ (own bookings only) |
| `/dashboard` | redirect to `/login` | ✅ (own bookings only) | ✅ (own bookings only) |
| `/admin` | redirect to `/login` | renders "Admin only" view (no data) | ✅ |
| `/custom-build` (GET) | ✅ | ✅ | ✅ |
| `/api/razorpay/*` | 401 | ✅ (with ownership check) | ✅ (with ownership check) |
| `/api/auth/*` | ✅ | ✅ | ✅ |

### 5.4 Server-action / route-handler role check
All server actions under `src/app/admin/actions.ts` and `src/app/dashboard/actions.ts` and `src/app/book/actions.ts` and `src/app/cart/actions.ts` start with an `auth()` check.

- **Admin actions** (`getAllBookings`, `markDemoReady`, `setStatus`, `toggleReviewApproval`, `deleteReview`, `deleteInquiry`, `createCoupon`, `deleteCoupon`, `toggleCouponActive`, `updateBookingStatus`) call `requireAdmin()` which throws `Unauthorized` if the session role is not `admin`. (This throw surfaces as an unhandled error in the Server Action; the calling client should be prepared for that.)
- **`validateCouponCode`** is callable by any **logged-in** user (not admin-gated), because buyers hit it from the booking form.

### 5.5 Ownership invariant
A user can only cancel / pay for / verify payment on a booking that is theirs (`bookings.userId = session.user.id`). The server enforces this in **every** payment route and in `cancelBooking`.

---

## 6. Pricing, Discounts, and Plan Pricing Constants

> **Note:** The "starts at ₹X" displayed on the catalog and home page is **display only**. The canonical source of truth for what a buyer pays is the server-side price computation in `src/app/book/actions.ts` and `src/app/cart/actions.ts`. Tests must use the **server-computed** amounts as ground truth, not the displayed text.

### 6.1 Plan prices (paise)
```
basic          = 99,900     // ₹999
complete       = 1,49,900   // ₹1,499
complete_call  = 1,99,900   // ₹1,999
```

### 6.2 Delivery urgency fees (paise)
```
2-day delivery  = 50,000   // +₹500
4-day delivery  = 10,000   // +₹100
6-day delivery  = 0
```

### 6.3 Booking-type discounts
- `standard` — no discount.
- `security` — **15% off the subtotal**, plus a **₹199 non-refundable** security deposit that must be paid before the booking becomes `pending`.

### 6.4 Security deposit
- **Always ₹199** (hard-coded as `19900` paise) for both single bookings and batch bookings.
- For a **batch security booking** (cart with multiple projects), the **single** ₹199 deposit covers **all** projects in the batch; the entire batch's bookings share one `security_razorpay_order_id`.

### 6.5 Coupon rule
- A coupon has a `discount_percent` (1–100) and a `min_projects` (default 2).
- It applies **only if** the user has, after the booking, at least `min_projects` total **active** bookings (`pending | building | demo_ready | awaiting_payment | paid | delivered`).
- A buyer can apply the coupon to the **current** cart **and** count their existing active bookings.
- For a cart with `cartCount` items, the formula is `userActiveBookings + cartCount >= min_projects`.
- If the user cancels an active booking and their active-bookings count drops below the threshold, `handleBookingCancellationRecalculation` revokes the coupon from any **still-unpaid** remaining active bookings sharing that coupon code. The price is reverted (divided by `1 - discountPercent/100`), the coupon fields are nulled, and `razorpayOrderId` is cleared so a fresh order must be created on next checkout.

### 6.6 Price calculation algorithm (server-side, single project)
```
basePrice  = PLAN_PRICES[supportPlan]
delivery   = deliveryDays === 2 ? 50,000 : deliveryDays === 4 ? 10,000 : 0
subtotal   = basePrice + delivery

if (bookingType === "security") {
  discountAppliedPercent = 15
  discountedAfterSecurity = round(subtotal * 0.85)
} else {
  discountedAfterSecurity = subtotal
}

if (couponCode is provided) {
  validate coupon exists, is active, and (activeBookings + 1) >= minProjects
  couponDiscountPercent = coupon.discountPercent
  couponCodeUsed = coupon.code (uppercased)
  discountedAfterSecurity = round(
    discountedAfterSecurity * (1 - couponDiscountPercent / 100)
  )
}

finalTotal = discountedAfterSecurity
```

### 6.7 Price calculation algorithm (server-side, batch)
- For each item: `itemPrice = PLAN_PRICES[item.package]`.
- `baseTotal = sum(itemPrice)`.
- Delivery fee is **assigned to the first item** (`deliveryFee = i === 0 ? deliveryFee : 0`).
- `subtotal = baseTotal + deliveryFee`.
- Same 15% security discount on `subtotal`.
- Same coupon discount on the discounted subtotal.
- Final total split across items **proportionally** by `itemSubtotal / subtotal` where `itemSubtotal = itemPrice + (i === 0 ? deliveryFee : 0)`. The **last** item absorbs any rounding remainder (`finalTotal - allocatedSum`).
- Security deposit (`security_amount = 19900`) is **only** written on the **first** booking in the batch; subsequent items get `security_amount = 0`.

### 6.8 Display-only vs server-true numbers
The client-side `CartCheckoutForm.tsx` and `BookingForm.tsx` perform their own price math for display. **The server is the authority.** If the two ever disagree, the server wins and the booking is created with the server value. Tests must not assert display-side math alone; assert server-side DB values.

---

## 7. Surfaces (Pages, Modals, Buttons)

### 7.1 Marketing / public surfaces

#### `GET /` — Catalog home
- Server component.
- Sections: Hero, Project catalog (with category filter), Pricing, How-it-works, About, What-you-get, Reviews (only if `approvedReviews.length > 0`), Feedback form, Custom-build form.
- Renders the **fallback** project list if the DB query fails or returns empty.
- Header: logo + nav + sign-in CTA (when logged out) or avatar/cart/admin/logout (when logged in).
- All section anchors (`#projects`, `#pricing`, `#about`, `#feedback`, `#custom-build`, `#reviews`).
- SEO: `generateMetadata()` returns OpenGraph + Twitter cards.

#### `GET /projects/[slug]` — Project detail
- Renders hero, visual mock, problem/features/why-for-viva/what-you-get sections, tech stack sidebar.
- "Book this project →" button opens `PackageSelectorModal`.
- Falls back to `FALLBACK_PROJECTS` if DB lookup fails.
- Returns 404 (`notFound()`) if project is missing or `status !== "active"`.

#### `GET /custom-build` — Custom build landing
- Same `CustomBuildForm` as embedded on the home page.

### 7.2 Auth

#### `GET /login`
- Shows "Continue with Google" button.
- Reads `?error=...` (NextAuth error code) and maps to a friendly message via `ERROR_MESSAGES`.
- If already signed in: redirects to `callbackUrl` (default `/dashboard`).
- The button posts to an inline server action that rate-limits by IP (`10 req / 15 min`) then calls `signIn("google", { redirectTo: callbackUrl })`.
- The IP rate-limit prefix is `auth`.

### 7.3 Booking flow

#### `GET /book/[projectSlug]`
- **Auth-gated by middleware** (see §5.2). Unauthed visitors are redirected to `/login?callbackUrl=/book/[slug]`.
- Returns 404 if project is missing or not `active`.
- Renders `BookingForm` pre-filled from the user's last profile (`users.name/phone/college/year/branch`).
- If `?err=...` is in the URL, the error is rendered in the alert (max 200 chars, HTML-stripped).

#### `BookingForm.tsx` (client component)
Fields:
| Field | Validation (client) | Validation (server) | Required |
| --- | --- | --- | --- |
| `buyerName` | `required`, `maxLength=100` | min 2, max 100, `stripHtml` | yes |
| `phone` | `required`, `minLength=10`, `maxLength=20` | regex `^[0-9+\s-]+$`, min 10, max 20 | yes |
| `college` | `required`, `minLength=2`, `maxLength=100` | min 2, max 100 | yes |
| `year` | required, one of "2nd"/"3rd"/"4th"/"5th" | min 1, max 40 | yes |
| `branch` | `required`, `minLength=2`, `maxLength=60` | min 2, max 60 | yes |
| `deliveryDays` | `<select>` "6"/"4"/"2" | z.enum(["2","4","6"]) | yes (default 6) |
| `bookingType` | radio "standard"/"security" | z.enum(["standard","security"]) | yes (default standard) |
| `supportPlan` | set per project (carried in form) | z.enum(["basic","complete","complete_call"]) default "complete" | yes |
| `couponCode` | optional, max 50 chars | optional, uppercased | no |
| `notes` | optional, max 2000 | max 2000, `stripHtml` | no |
| `confirm_email` (honeypot) | hidden, `tabIndex=-1`, `autoComplete=off` | if non-empty ⇒ redirect with `?err=Spam+detected` | no |

- Submit opens a **confirmation modal** with a price-breakdown receipt; the user must click "Confirm Booking" to actually submit.
- The submit calls `createBooking(formData)` server action.
- On redirect, displays the appropriate error or success state.

#### `POST createBooking` — Server action (`src/app/book/actions.ts`)
Pipeline:
1. **Auth**: `auth()`. If not logged in ⇒ `redirect("/login?callbackUrl=/book")`.
2. **Honeypot**: `formData.get("confirm_email")` non-empty ⇒ `redirect("/book/[slug]?err=Spam+detected")`.
3. **Rate limit**: IP, 5 req / 1 hr, prefix `booking`. Over-limit ⇒ `redirect("/book/[slug]?err=Too+many+...")`.
4. **Zod parse** via `bookingSchema`. On failure ⇒ `redirect("/book/[slug]?err=<firstIssueMessage>")`.
5. **Project lookup** by `data.projectId`. Missing ⇒ `redirect("/book/[slug]?err=Project+not+found")`.
6. **Price calculation** as per §6.6.
7. **Coupon validation** (server-side) via `validateCouponCode` with `cartCount = 1`. On failure ⇒ `redirect("/book/[slug]?err=<couponError>")`.
8. **Update user profile** with `name, phone, college, year, branch`.
9. **Insert booking row** with `status: isSecurity ? "awaiting_security_payment" : "pending"`, `securityPaid: false`, `securityAmount: 19900` (if security).
10. **If security booking**: create a Razorpay order for `19900` paise with `notes.isSecurityDeposit = "true"`, `notes.bookingId = created.id`, `notes.projectSlug = project.slug`. Persist the `security_razorpay_order_id`.
11. **If standard booking**: enqueue `onBookingCreated` (sheets append + admin email), `revalidatePath("/dashboard")` and `revalidatePath("/admin")`, then `redirect("/book/success")`.
12. **If security booking**: `revalidatePath("/dashboard")` + `revalidatePath("/admin")`, then `redirect("/book/[slug]/pay-security?bookingId=...")`.

#### `GET /book/[projectSlug]/pay-security` — Security deposit checkout
- Auth-gated.
- Reads `?bookingId=...` from query string.
- Fetches the booking joined with its project, filtered by `bookings.id = bookingId AND bookings.userId = session.user.id AND projects.slug = projectSlug`.
- If not found, redirects to `/dashboard`.
- If `status !== "awaiting_security_payment"` or `securityPaid`, redirects to `/dashboard`.
- Loads `https://checkout.razorpay.com/v1/checkout.js` via `next/script`.
- Renders `PaySecurityButton` with `bookingId`, `securityOrderId`, `razorpayKeyId` (from `NEXT_PUBLIC_RAZORPAY_KEY_ID`).
- If Razorpay is not configured server-side, shows an error alert instead of the button.

#### `PaySecurityButton.tsx` (client)
- Opens Razorpay checkout with `order_id = securityOrderId`, `amount = 19900`, `currency = "INR"`.
- On success, POSTs to `/api/razorpay/verify-security` with `{ bookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature }`.
- On 200, navigates to `/book/success?security=paid`.
- On non-200, alerts the error and navigates to `/dashboard?security=failed`.
- On modal dismiss, just clears the loading state (does not navigate).

#### `POST /api/razorpay/verify-security` — Route handler
Pipeline:
1. Body size limit 10 KB.
2. **Auth**: must be logged in.
3. **Rate limit**: 30 req / 1 min per IP, prefix `verify_security`.
4. **JSON parse**; all four fields required.
5. **Signature verify** via `verifyPaymentSignature(orderId, paymentId, signature)` (HMAC-SHA256 with `RAZORPAY_KEY_SECRET`, `timingSafeEqual`).
6. **If `bookingId === "placeholder"`** (cart-batch path), fetch **all** bookings where `security_razorpay_order_id = orderId AND userId = session.user.id`. Otherwise fetch the single booking by id.
7. If no rows ⇒ 404. If `orderId !== firstRow.booking.security_razorpay_order_id` ⇒ 400.
8. Filter to `status === "awaiting_security_payment" && !securityPaid`. If zero left, return `{ ok: true }` (idempotency).
9. **Update** all matching rows: `status: "pending"`, `securityPaid: true`, `securityRazorpayPaymentId: <id>`.
10. **Trigger** `onBookingCreated` for each row in the batch.
11. `revalidatePath("/dashboard")` and `revalidatePath("/admin")`.

#### `GET /book/[projectSlug]/pay` — Final payment page
- Auth-gated.
- Fetches the most-recent booking for `(userId, projectSlug)`. If none, renders a "No pending payment" view.
- If booking `status` is not `demo_ready` or `awaiting_payment`, shows "Your booking isn't ready for payment yet".
- If Razorpay is not configured, shows an error alert.
- Otherwise renders `PayButton` with `bookingId`, `totalAmount` (paise), and `razorpayKeyId`.

#### `PayButton.tsx` (client)
- POSTs `{ bookingId }` to `/api/razorpay/create-order` to (re)create the order.
- Opens Razorpay checkout with the returned `{ orderId, amount, currency }`.
- On success, POSTs to `/api/razorpay/verify-payment` with `{ bookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature }`.
- On 200, navigates to `/dashboard?payment=success`.
- On non-200, alerts the error and navigates to `/dashboard?payment=failed`.
- On modal dismiss, navigates to `/dashboard?payment=cancelled`.

#### `POST /api/razorpay/create-order` — Route handler
1. Body size limit 10 KB.
2. **Rate limit**: 100 req / 1 min per IP, prefix `create_order`.
3. **Auth**: logged in.
4. **Razorpay configured** check; else 503.
5. JSON parse; `bookingId` required.
6. **Fetch booking + project**. 404 if missing.
7. **Ownership check**: `booking.userId === session.user.id`; else 403.
8. **Status check**: `status ∈ { demo_ready, awaiting_payment }`; else 400.
9. **Amount check**: `totalAmount` must be > 0; else 400.
10. **If no existing `razorpayOrderId`**: call `createRazorpayOrder({ amountPaise: totalAmount, receipt: bookingId, notes: { bookingId, projectSlug } })`. Persist as `razorpay_order_id` and set `status: "awaiting_payment"`.
11. **If `razorpayOrderId` already set**: just ensure `status === "awaiting_payment"` (no new order, no new Razorpay charge).
12. Return `{ orderId, amount, currency, bookingId }`.

#### `POST /api/razorpay/verify-payment` — Route handler
1. Body size limit 10 KB.
2. **Auth**: logged in.
3. **Rate limit**: 30 req / 1 min per IP, prefix `verify_payment`.
4. JSON parse; all four fields required.
5. **Signature verify** with `RAZORPAY_KEY_SECRET`.
6. **Fetch booking + project + user** by `bookingId`. 404 if missing.
7. **Ownership check**: 403 if `booking.userId !== session.user.id`.
8. **Order-id match**: 400 if `razorpayOrderId !== booking.razorpayOrderId`.
9. **Status check**: 400 unless `status ∈ { demo_ready, awaiting_payment }`.
10. **Idempotency**: if `paymentStatus === "paid"`, return `{ ok: true, alreadyProcessed: true }`.
11. **Amount re-check**: fetch the Razorpay order (`fetchRazorpayOrder`) and 400 if the order's `amount` differs from `booking.totalAmount`.
12. **Update** (with `AND paymentStatus <> 'paid'` guard for race-safety): `status: "paid"`, `paymentStatus: "paid"`, `razorpayPaymentId: <id>`, `demoApprovedAt: now()`. If no row was updated, return `{ ok: true, alreadyProcessed: true }`.
13. Send `sendPaymentReceiptEmail` (fire-and-forget).
14. `revalidatePath("/dashboard")` and `revalidatePath("/admin")`.

#### `POST /api/razorpay/webhook` — Route handler
1. Reject if `Content-Length` header > 10 KB (before reading body) AND if the actual body > 10 KB.
2. Read `x-razorpay-signature`. **Verify** via `verifyWebhookSignature(raw, sig)` (HMAC-SHA256 with `RAZORPAY_WEBHOOK_SECRET`, `timingSafeEqual`).
3. JSON parse.
4. **Only handle `event === "payment.captured"`**; return `{ ok: true, ignored: <event> }` for anything else.
5. Extract `payment.entity`.
6. **Find booking** by `razorpay_order_id = payment.order_id OR security_razorpay_order_id = payment.order_id`.
7. If not found ⇒ 404. If `payment.amount !== expectedAmount` (19900 for security, `booking.totalAmount` for final) ⇒ 400.
8. **If security**: skip if already `securityPaid`; otherwise update **all** bookings sharing that `security_razorpay_order_id` to `status: "pending"`, `securityPaid: true`, `securityRazorpayPaymentId: payment.id`. Then re-fetch and trigger `onBookingCreated` for each.
9. **If final payment**: skip if `paymentStatus === "paid"`; otherwise update (with `AND paymentStatus <> 'paid'` guard) to `status: "paid"`, `paymentStatus: "paid"`, `razorpayPaymentId`, `demoApprovedAt: now()`. If no row updated, idempotent return. Send `sendPaymentReceiptEmail`.

### 7.4 Cart flow

#### `GET /cart` — Cart + checkout
- Auth-gated.
- Renders `CartCheckoutForm` with `dbUser` profile and the cart from `localStorage` (`devprojects_cart`).
- Cart items are read via `useSyncExternalStore` listening to `cart-updated` and `storage` events.

#### `CartCheckoutForm.tsx` (client)
- Cart is a JSON-encoded `CartItem[]` in `localStorage` under `devprojects_cart`.
- Each item shape: `{ projectId, projectSlug, projectName, package: "basic" | "complete" | "complete_call" }`.
- Operations: `handleRemoveItem`, `handleUpdatePackage`, `handleApplyCoupon`, `handleSubmit`, `handleConfirmBooking`.
- Display-only price math mirrors the server (see §6.7).
- `handleConfirmBooking` calls `createBatchBookings(formData)` server action.

#### `POST createBatchBookings` — Server action (`src/app/cart/actions.ts`)
Pipeline:
1. **Auth**: must be logged in.
2. **Honeypot** check.
3. **Rate limit**: 5 req / 1 hr per IP, prefix `batch_booking`.
4. **Zod parse** of `batchBookingSchema` (mirror of `bookingSchema` but with `cartItems: z.string()` instead of `projectId`).
5. **Parse `cartItems`** as JSON; on parse error ⇒ `redirect("/cart?err=Cart+data+corrupted")`.
6. **Empty cart** ⇒ `redirect("/cart?err=Cart+is+empty")`.
7. **Price calculation** per §6.7.
8. **Coupon validation** with `cartCount = items.length`.
9. **Update user profile** with latest form fields.
10. **Insert bookings sequentially** (no transaction). For each item: `status: isSecurity ? "awaiting_security_payment" : "pending"`, `totalAmount: allocatedAmount`, `securityAmount: i === 0 && isSecurity ? 19900 : 0`, `deliveryFee: i === 0 ? deliveryFee : 0`, `supportPlan: item.package`.
11. **If security booking**: create **one** Razorpay order for `19900` paise with `notes.isSecurityDeposit = "true"`, `notes.bookingIds: <comma-joined>`. Update **all** bookings in the batch with this `security_razorpay_order_id`.
12. **If security**: `revalidatePath` then `redirect("/cart/pay-security?orderId=<id>")`.
13. **If standard**: trigger `onBookingCreated` for each booking (best-effort, fire-and-forget). `revalidatePath` then `redirect("/book/success")`.

#### `GET /cart/pay-security` — Batch security deposit checkout
- Auth-gated.
- Reads `?orderId=...` from query.
- Fetches all bookings with `security_razorpay_order_id = orderId AND userId = session.user.id`.
- If zero rows, redirect to `/dashboard`. If all rows already have `status !== "awaiting_security_payment"` or `securityPaid = true`, redirect to `/dashboard`.
- Loads Razorpay checkout.js.
- Renders `PaySecurityButton` with `securityOrderId` and `razorpayKeyId` (no `bookingId` is needed — the cart `PaySecurityButton` hard-codes `bookingId: "placeholder"`).

### 7.5 Dashboard

#### `GET /dashboard` — User dashboard
- Auth-gated.
- Fetches the user's bookings joined with project data, ordered by `createdAt DESC`.
- For each booking shows:
  - Project name + booking date + total (if any) + booking type pill.
  - `CancelButton` if status is `pending | building | awaiting_security_payment`.
  - "Pay ₹199 now" link if `status === "awaiting_security_payment"`.
  - "View demo" + "Pay ₹X" if `status === "demo_ready" | "awaiting_payment"` and `demoUrl` is set.
  - "Payment received" notice if `status === "paid"`.
  - "Delivered" notice if `status === "delivered"`.
- If the user has no bookings, shows an empty state with a "Browse projects →" CTA.

#### `POST cancelBooking` — Server action
- Auth required.
- Fetches the booking + project where `id = bookingId AND userId = session.user.id`. 404 if not found.
- Only allowed if `status ∈ { pending, building, awaiting_security_payment }`; otherwise returns `{ ok: false, error: "Cannot cancel booking with status: <status>" }`.
- Sets `status = "cancelled"`.
- Triggers `handleBookingCancellationRecalculation(userId, couponCode)` to revoke coupons if needed.
- Sends `sendCancellationEmail` to admin.
- `revalidatePath` dashboard + admin.

### 7.6 Admin

#### `GET /admin`
- Auth required; non-admin gets an "Admin only" view (no data).
- Server-fetches: all bookings joined with projects + users, all inquiries, all reviews, all coupons.
- Renders `AdminDashboard` with all of the above.

#### `AdminDashboard.tsx` (client) — tabs
- **Bookings**: list with search (name/email/project) + status filter. Each row is an `AdminBookingRow` (collapsible) with controls to mark `demo_ready` (requires `https://` URL), `building`, `paid`, `delivered`, `cancelled`. The `Mark demo ready` action also emails the buyer with a "demo is ready" notification that includes the price.
- **Inquiries**: list of `contact_dm` rows with a delete button.
- **Reviews**: list of `review` rows with Approve / Reject toggle and Delete.
- **Coupons**: form to create (code, `discountPercent`, `minProjects`). List of existing coupons with Activate/Deactivate and Delete.
- **Analytics**: total revenue, active builds, awaiting payment count, conversion rate, top projects by booking count.

#### Admin server actions (`src/app/admin/actions.ts`)
All start with `await requireAdmin()` which throws `Unauthorized` if not admin. Throwing `Unauthorized` will surface as a server-action error to the client.

- `getAllBookings()` — returns all bookings + project + user.
- `markDemoReady(formData)` — expects `bookingId` + `demoUrl`. Validates `demoUrl` with `z.string().url().refine(starts with https://)`. Looks up booking. Updates `status: "demo_ready"`, `demoUrl`, `demoSentAt: now()`. Sends `sendDemoReadyEmail`.
- `setStatus(formData)` — delegates to `updateBookingStatus` in `book/actions.ts`.
- `toggleReviewApproval(reviewId)` — flips `approved`.
- `deleteReview(reviewId)` — deletes row.
- `deleteInquiry(inquiryId)` — deletes row.
- `createCoupon(formData)` — reads `code`, `discountPercent`, `minProjects`. Uppercases code. Validates code length ≥ 2, discount 1–100. Inserts with `active: true`. Catches `code === "23505"` (Postgres unique violation) ⇒ "Coupon code already exists". On any other error ⇒ "Failed to create coupon".
- `deleteCoupon(couponId)` — deletes row.
- `toggleCouponActive(couponId)` — flips `active`.
- `validateCouponCode(code, cartCount = 1)` — auth-gated but **not** admin-gated (buyers can call it). Reads coupon by `code` (uppercased). 404/inactive ⇒ "Invalid or inactive coupon code". Counts user's active bookings (excludes `cancelled`). If `activeBookings + cartCount < coupon.minProjects` ⇒ descriptive error. Otherwise returns `{ ok: true, discountPercent, code }`.

### 7.7 Custom-build request (public)

#### `POST submitCustomRequest` — Server action (`src/app/custom-build/actions.ts`)
Pipeline:
1. **Honeypot** check.
2. **Rate limit**: 5 req / 1 hr per IP, prefix `custom-build`.
3. **Zod parse** of `customBuildSchema` (name, email, domain, builtBefore, project, projectIdea, requirements, deadline).
4. Compile the fields into a structured `messageText` string.
5. Call `onContactCreated({ name, email, message, createdAt })` which:
   - Inserts a `contact_dm` row (best-effort, logs on error).
   - Triggers `appendContactToSheet` + `sendContactEmail` in parallel (best-effort).

### 7.8 Feedback / testimonials (public)

#### `POST submitFeedback` — Server action (`src/app/actions.ts`)
Pipeline:
1. **Honeypot** check.
2. **Rate limit**: 5 req / 1 hr per IP, prefix `feedback`.
3. **Zod parse** of `reviewSchema` (name, role, stars int 1–5, content ≥ 10 chars).
4. Insert with `approved: false` (must be approved by admin).
5. `revalidatePath("/")`.

### 7.9 System / utility

- `GET /api/auth/[...nextauth]` — NextAuth handler (GET and POST).
- `GET /robots.txt`, `GET /sitemap.xml` — static SEO files.
- `app/not-found.tsx` — custom 404.
- `app/error.tsx` — segment-level error boundary.
- `app/global-error.tsx` — root-level error boundary (self-contained, ships its own `<html>`/`<body>`).

---

## 8. Security Architecture (exhaustive)

### 8.1 HTTP security headers (`next.config.ts`, all paths)
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Content-Security-Policy` — see full string below.

### 8.2 Content Security Policy
```
default-src 'self'
script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com
style-src 'self' 'unsafe-inline'
font-src 'self' data:
img-src 'self' data: https:
connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://accounts.google.com https://sheets.googleapis.com https://api.resend.com
frame-src https://checkout.razorpay.com https://api.razorpay.com
```

**`unsafe-inline` and `unsafe-eval` are present in `script-src`** because Razorpay's hosted checkout requires them. This is an explicit, accepted risk.

### 8.3 Authentication
- Google OAuth via NextAuth v5.
- JWT session strategy (no DB session rows in the hot path).
- 32+ char `NEXTAUTH_SECRET` (in production).
- `signIn` page custom-rendered at `/login`.
- Custom IP rate limit (10 req / 15 min, prefix `auth`) on the login server action.
- NextAuth error codes mapped to friendly messages.

### 8.4 Authorization
- Middleware (`src/proxy.ts`) blocks `/dashboard`, `/admin`, `/book/*` for anonymous.
- Per-action `auth()` checks.
- Admin actions call `requireAdmin()` which throws on non-admin (note: this throws, not redirects — see test cases).
- Per-booking ownership check on every payment route (`create-order`, `verify-payment`, `verify-security`).

### 8.5 Input validation
- Every public form has a Zod schema in `src/lib/validators.ts`.
- All `string` fields run through `stripHtml` (regex `/<[^>]*>/g`) before DB writes and email rendering.
- Zod schema-level limits: `max(100)` for names, `max(2000)` for notes/messages, `max(254)` for emails.
- Phone is constrained to `^[0-9+\s-]+$`, 10–20 chars.
- All server actions reject unknown / extra fields implicitly (Zod default is to strip, not reject — for stricter rejection, see Test Plan §10.2).
- **Route-handler body size**: 10 KB hard cap (`text().length > 10240`).
- **Webhook body size**: 10 KB hard cap on both header (`content-length`) and body.

### 8.6 Rate limiting
- 5 req / 1 hr per IP: `booking`, `batch_booking`, `feedback`, `custom-build`.
- 100 req / 1 min per IP: `create_order`.
- 30 req / 1 min per IP: `verify_payment`, `verify_security`.
- 10 req / 15 min per IP: `auth` (login).
- Backends: Upstash Redis (sliding window) in production; in-memory `Map` (per-process, per-cold-start) fallback.
- IP source: `x-forwarded-for` first hop → `x-real-ip` → `127.0.0.1`.

### 8.7 Honeypot
- All public forms (booking, cart, feedback, custom-build) carry a hidden field `confirm_email` (or `confirm_email` for cart) that humans don't fill; bots that fill it get the `Spam+detected` redirect / error.

### 8.8 Payment security
- **Order creation**: server-side, never client-controlled.
- **Amount authority**: server `totalAmount` (paise) is the source of truth. `verify-payment` re-fetches the Razorpay order and rejects on mismatch.
- **Signature verification**: `crypto.timingSafeEqual` with `Buffer.from(expected, "hex")` vs `Buffer.from(signature, "hex")` for **both** the order `verify-payment` path and the `webhook` path.
- **Idempotency**: `verify-payment` and the webhook both use `AND paymentStatus <> 'paid'` guards to prevent double-update races.
- **Webhook auth**: `x-razorpay-signature` header verified with `RAZORPAY_WEBHOOK_SECRET`; unsigned or invalid ⇒ 400.

### 8.9 Concurrency
- The Neon HTTP driver has no transaction primitive, so multi-row writes are sequential.
- `createBatchBookings` inserts N bookings one by one. A crash between inserts leaves some rows created and some not; on the next attempt the user re-submits the cart and gets a new batch.
- The unique indexes on `razorpay_order_id` and `razorpay_payment_id` prevent a Razorpay-side retry from creating a duplicate DB row.

### 8.10 Output encoding
- All user-supplied content rendered into emails is run through a local `escape()` HTML-encoder before interpolation.
- React's default JSX escaping applies for all UI text.

### 8.11 Logging
- Errors are logged to `console.error` with `[email]`, `[sheets]`, `[db]`, `[notify]` prefixes.
- No full request bodies, tokens, or PII are logged intentionally.
- `[app-error]` logs `error.message`, `error.digest`, and `error.stack` to the browser console.

---

## 9. Edge Cases, Edge Inputs, and Known Risks

### 9.1 Pricing / arithmetic
- **Coupon on top of security discount**: both stack multiplicatively. A 15% security discount followed by a 15% coupon on a ₹1,500 base = `1500 * 0.85 * 0.85 = 1083.75` ⇒ rounds to `1084` (paise `108400`).
- **Rounding remainder absorption**: in batch allocations, the last item absorbs the remainder so that `sum(item.totalAmount) == finalTotal` exactly.
- **Coupon on a batch where `minProjects` is met only via the cart**: a user with 0 active bookings can apply a `minProjects=2` coupon to a 2-item cart. The validation uses `activeBookings + cartCount >= minProjects`.
- **Coupon revoked on cancel**: a coupon becomes invalid on the **remaining** unpaid bookings if the active count falls below the threshold. Paid bookings keep the discount (no claw-back).
- **`totalAmount` cleared on coupon revocation**: `razorpayOrderId` is also cleared, forcing a fresh order on next checkout.

### 9.2 Auth / session
- Session role is fetched from DB on every login (not on every request). If an admin's role is demoted to `user` mid-session, the existing JWT will still show `admin` until the token expires.
- `session.user.role` is typed as `string` via cast in many places; the value comes from the DB and is constrained to `'user' | 'admin'` only by convention, not by the type system.
- `requireAdmin()` **throws** `Unauthorized` rather than returning a redirect. Server actions that call it and don't `try/catch` will surface the error to the client.
- `updateBookingStatus` (admin) **explicitly refuses** to set status to `'paid'` — admin must use the payment flow. This prevents an admin from faking a payment confirmation in the DB.

### 9.3 Payments
- A user clicking "Pay" twice quickly: the second `create-order` call sees an existing `razorpayOrderId` and does not create a new one, but does ensure `status = "awaiting_payment"`. No double-charge.
- A user paying for a booking whose Razorpay order was created, but the webhook never fired: `verify-payment` (client-side) still updates the DB; the webhook is a backup. If the client-side call also fails, the booking stays in `awaiting_payment` and the admin must intervene.
- **Webhook amount-mismatch is an error, not a success**: if `payment.amount !== expectedAmount`, the webhook returns 400 and Razorpay will retry. The system never silently accepts a wrong amount.
- A webhook event for a `payment.captured` whose order belongs to a batch security deposit **also** triggers admin notifications for every booking in the batch.
- **`fetchRazorpayOrder` failure** (e.g. Razorpay 5xx) on the `verify-payment` path: the code does `if (rzpOrder && rzpOrder.amount !== ...)` — if `rzpOrder` is `null`, the check is **skipped** and the booking is updated. This is a deliberate degradation but means a Razorpay outage that prevents the amount check could allow a forged `verify-payment` to succeed **iff** the signature is also valid (which requires the attacker to have the key). Net risk: low, but worth noting.

### 9.4 Coupons
- **Coupon code normalization**: the input is uppercased and trimmed before lookup; stored codes are also uppercase.
- **Coupon uniqueness**: enforced by DB unique index + admin action catches `23505`.
- **Coupon `min_projects` is a *user-level* active-bookings count, not a *project* count.** A user with 3 active bookings in 1 project still satisfies `min_projects = 2` (it's about how many *items* they have, not how many *unique* projects). This may or may not match admin intent.

### 9.5 Cart
- The cart is **client-side only** (localStorage). A user with cleared cookies loses their cart.
- The cart can contain **duplicates** if the user adds the same project twice with different packages (the second `handleSelectPackage` updates the first instead — see code). However, removing and re-adding the same project can create two entries because the deduplication is by `projectId`. **Test: add → remove → add again** — should result in one entry.
- The cart's `cartItems` JSON is **trusted** by the server after parsing; prices are **recomputed** server-side. So a user can spoof a "free" package in the cart, but the server will charge them the real price.
- A user with a non-empty cart that has been cleared in the meantime will see "Cart is empty" on submit.

### 9.6 Booking form quirks
- `supportPlan` has no UI control on the single-project form — it is always sent as `complete` (the default). The actual selection happens at the `PackageSelectorModal` step (which is a *client-side* write to localStorage, not a server-side write). On `BookingForm` the support plan defaults to `complete` (₹1,499). The CTA on the catalog uses `PackageSelectorModal`, which writes to cart. The `book/[slug]` page does **not** read the cart; it always submits `supportPlan: "complete"`.
- **Book-page price discrepancy**: the home/catalog `PackageSelectorModal` shows "₹999 / ₹1,499 / ₹1,999" but the per-project `BookingForm` always uses `supportPlan = "complete"` (₹1,499). A user selecting "Basic" (₹999) in the modal and then going to `/book/[slug]` will see ₹1,499 as the base price. This is a known UX inconsistency.

### 9.7 Admin
- Admin can flip any booking to `cancelled`, but **cannot** manually set `paid` (explicitly blocked in `updateBookingStatus`).
- Admin can delete reviews and inquiries without confirmation beyond a browser `confirm()`.
- Admin can mark `demo_ready` only with a `https://` URL (Zod refine).
- **Admin `setStatus` call to `setStatus(formData)` sends `demoUrl` along**, but `updateBookingStatus` only uses `demoUrl` when the new status is `demo_ready`; otherwise `demoUrl` is ignored. So an admin can update a status and provide a URL that is silently discarded if the new status isn't `demo_ready`.
- `markDemoReady` is a separate action from `setStatus`. Calling `setStatus` with `status = "demo_ready"` and a URL sets the URL via `updateBookingStatus` (which sets `demoSentAt` too). Calling `markDemoReady` also sends the email. So they are not perfectly equivalent.

### 9.8 Webhook edge cases
- **Multiple `payment.captured` for the same order**: idempotency guard via `AND paymentStatus <> 'paid'` (or `securityPaid` check) prevents double-update.
- **Unknown `event` types**: webhook returns 200 with `{ ok: true, ignored: <event> }` so Razorpay does not retry forever.
- **Bad JSON in webhook body**: 400 response; Razorpay may retry.
- **Missing `x-razorpay-signature` header**: 400 "Invalid signature".
- **No booking found for `payment.order_id`**: 404 — Razorpay will retry. This is a misconfiguration indicator (Razorpay paid for an order that the app didn't create).

### 9.9 Webhook vs verify-payment race
Both the client `verify-payment` and the server `webhook` can fire for the same payment. The `AND paymentStatus <> 'paid'` guard plus the unique index on `razorpay_payment_id` ensures only one writer wins. The losing call returns idempotent success.

### 9.10 LocalStorage / XSS surface
- All cart JSON is treated as untrusted client data. The server re-parses and re-validates.
- The honeypot field name is `confirm_email`. If a bot author reads this source, they will know to skip it. This is acceptable: the honeypot is defense-in-depth, not a primary defense.

### 9.11 Email / Sheets
- Email and Sheets are best-effort. Failures are logged but don't break the user flow.
- Sheet sync accepts a JSON service account key in **multiple formats** (raw JSON, double-encoded, single-quoted, double-quoted, escaped quotes). The parser tries each candidate. This is a security-positive feature (tolerates env-var quoting weirdness) but also means any non-credential-looking string in `GOOGLE_SERVICE_ACCOUNT_KEY` is logged with a warning.
- The fallback admin email is hard-coded to `aayushxverse@gmail.com` if `ADMIN_NOTIFICATION_EMAIL` is not set.

### 9.12 Concurrency hazards worth testing
- A booking being cancelled and verified-paid in the same second: the `update` in `verify-payment` includes a `status` precondition, but the `AND paymentStatus <> 'paid'` is the only atomic check. The `status = demo_ready | awaiting_payment` precondition is enforced via read-then-write without a `WHERE status IN (...)` clause. **A booking that is `cancelled` between the read and the write will still be flipped to `paid`** (but the `paymentStatus` will also be flipped to `paid`, so the row is internally inconsistent). This is a soft bug; test as: create a booking, mark it `cancelled` in the DB directly, then call `verify-payment` — the booking will become `status = "paid"` even though it was cancelled.
- Two browser tabs paying for the same booking concurrently: both `create-order` calls may see no `razorpayOrderId` (if the first hasn't committed), both call Razorpay, both write different `razorpayOrderId`s — the second one fails the unique index at the DB level. Verify the system does not crash (returns a clear error).

### 9.13 UX / accessibility
- All forms have `required` and `maxLength` on inputs.
- Honeypot fields use `tabIndex={-1}`, `autoComplete="off"`, and a `display: none` wrapper.
- The Header uses `aria-label` for cart and avatar links.
- Skip link `Skip to main content` is rendered on home and project detail pages (visually hidden, focusable).
- `skip-link sr-only` class — verify it actually reveals on focus (CSS not inspected in this doc).
- The login page maps NextAuth error codes to friendly messages.

---

## 10. Test Plan Scaffold (what to cover)

This document does not assert behaviour; it enumerates what the test sprint should attack.

### 10.1 Functional / happy-path coverage
- Visitor lands on `/`, sees 7 projects + "Request a Custom Build" card, 4 plan cards, reviews (only when DB has approved reviews), feedback form, custom-build form.
- Visitor clicks "Project page" on a card → `/projects/[slug]` renders detail page.
- Visitor clicks "Book this project →" → `PackageSelectorModal` opens, three plans shown.
- Selecting a plan adds to cart, header cart count increments, modal switches to "Added to Cart" state.
- "Go to Cart & Checkout →" navigates to `/cart`.
- Empty cart on `/cart` shows the empty-state card.
- Logged-in user fills `BookingForm`, opens the receipt modal, clicks "Confirm Booking", and is redirected to `/book/success`.
- Standard booking appears in `/dashboard` with status `pending`.
- Admin marks demo ready with `https://...` URL → buyer receives email and dashboard shows demo link + "Pay" button.
- Buyer pays via Razorpay → `verify-payment` succeeds → status `paid`, `paymentStatus = "paid"`, `demoApprovedAt` set, receipt email sent.
- Admin marks `delivered` → buyer sees "Delivered" notice.

### 10.2 Input validation / security tests
- All numeric / length / regex boundaries on every form.
- XSS payloads in `buyerName`, `notes`, `couponCode`, `customBuild.message`, `review.content`. Verify they are `stripHtml`'d before storage and `escape()`'d before email rendering.
- SQL injection: confirm the project uses Drizzle parameterised queries (it does). Try classic payloads in all text fields.
- CSRF on Server Actions: confirm the action rejects cross-origin POSTs that don't carry a Next-Action header.
- CSRF on `/api/razorpay/*` route handlers: there is **no CSRF token**; the handlers rely on the session cookie. Confirm SameSite=Lax is set (Next.js default).
- IDOR: for each `/api/razorpay/*` endpoint, try a `bookingId` belonging to another user. Expect 403 or 404.
- Privilege escalation: try to call `markDemoReady`, `setStatus`, `createCoupon` etc. from a non-admin session. Expect `Unauthorized` thrown.
- Admin role flapping: a non-admin hitting `/admin` should see the "Admin only" view, not a redirect.
- `?err=` reflected XSS in `BookingForm` page: the code does `stripHtml(rawErr).slice(0, 200)`. Verify the `slice` and `stripHtml` are sufficient.
- Honeypot: submit any form with `confirm_email` non-empty. Verify `Spam+detected` redirect / error.
- Rate-limit: spam `/book/[slug]` 6 times in a minute ⇒ 6th redirected to `?err=Too+many+booking+requests.+...`.
- Webhook signature: POST to `/api/razorpay/webhook` with a body that has `event: "payment.captured"` and **no** signature ⇒ 400.
- Webhook signature with wrong signature ⇒ 400.
- Webhook signature with **right** signature, wrong `payment.amount` ⇒ 400.
- Webhook signature with right signature, right amount, unknown `order_id` ⇒ 404.
- Verify-payment signature with forged `razorpay_signature` ⇒ 400.
- Verify-payment signature with **another user's** `bookingId` ⇒ 403.
- Verify-payment for a `cancelled` booking ⇒ 400 (status not in `demo_ready`/`awaiting_payment`).
- Verify-payment for a `paid` booking ⇒ 200 `{ ok: true, alreadyProcessed: true }`.
- `create-order` for a booking with `status != demo_ready && != awaiting_payment` ⇒ 400.
- `create-order` for a booking with `totalAmount <= 0` ⇒ 400.
- `create-order` for a booking belonging to another user ⇒ 403.
- Coupon code `null`, `""`, `"  "` (whitespace), `"btech15"` (lowercase), `"BTECH15"`, unknown code, inactive code, valid code with insufficient active bookings, valid code with sufficient active bookings.
- Coupon min-projects: a user with 0 active bookings and a 1-item cart with `min_projects=2` coupon ⇒ error. With 1 active booking + 1 cart item ⇒ OK.
- Login rate-limit: 11 sign-in attempts in 15 min from one IP ⇒ 11th is rate-limited.
- Login with OAuth error: visit `/login?error=OAuthAccountNotLinked` ⇒ friendly message.
- Production env guard: set `RAZORPAY_KEY_SECRET=dev-rzp-secret` and `NODE_ENV=production` ⇒ app throws on boot.
- Production env guard with all dev defaults ⇒ throws listing all leaked vars.
- Build-phase bypass: with `NEXT_PHASE=phase-production-build`, env defaults are accepted.
- HSTS / CSP / X-Frame-Options / X-Content-Type-Options / Referrer-Policy / Permissions-Policy headers present on every response.
- CSP does not include `unsafe-inline` except in `script-src` (acceptable for Razorpay).
- Robots.txt and sitemap.xml render correctly.

### 10.3 Data-integrity tests
- Two simultaneous batch-bookings from the same user for the same projects create **two** distinct batches (verified by `razorpayOrderId` distinctness and the `security_razorpay_order_id` unique-index if security).
- A coupon applied to a 2-project batch: cancel one ⇒ the other has its coupon revoked (if unpaid).
- A coupon applied to a 2-project batch: cancel one but the other is already `paid` ⇒ the other **retains** the coupon discount.
- A user books 2 projects with `min_projects=2` coupon, then pays for one, then cancels the other ⇒ paid booking keeps the discount, the cancelled one is gone.
- All 7 seeded projects are visible on the catalog page (status `active`).
- Projects with status `paused` or `archived` are not bookable (the `BookingForm` page returns 404 for non-active).
- Reviews with `approved = false` do not show on the home page.
- Reviews with `approved = true` show on the home page.
- After admin toggles a review's `approved` field, the home page reflects the change on the next request (revalidation).
- Demo URL validation: an admin trying to mark `demo_ready` with `http://example.com` (no `https://`) ⇒ error.
- Demo URL validation: a string with `https://` but no domain (`https://`) ⇒ Zod fails on `.url()`.
- Phone validation: `+91 98xxxxxxxx` (20 chars, with space and `+`) accepted; `abc` rejected; `+` alone rejected.
- Year validation: empty string rejected; `5th year (integrated)` accepted; `99th year` accepted (max 40 char OK).

### 10.4 UI / accessibility tests
- Header cart badge appears when cart has 1+ items, hides at 0.
- Header shows "Admin" link only for admin users.
- Header avatar shows Google image, or first letter of name, or "?" fallback.
- Logout link hits `/api/auth/signout` (NextAuth handles the rest).
- All modals trap focus and dismiss on ESC and on backdrop click (where applicable — verify with keyboard).
- `aria-label` on cart and avatar links.
- `role="tablist"` on category filter.
- `aria-selected` on the active tab.
- Skip link works on home and project detail.
- `not-found.tsx` shows a 404 message.
- `error.tsx` shows a generic error with digest.
- `global-error.tsx` renders without the root layout (ships its own `<html>`/`<body>`).
- All forms have `required` on mandatory fields.
- All numeric inputs have `min`/`max` where relevant.
- `maxLength` set on every text input.

### 10.5 Negative / 4xx tests
- POST `/api/razorpay/create-order` with no body ⇒ 400 "Bad JSON payload".
- POST `/api/razorpay/create-order` with empty body ⇒ 400 "bookingId required".
- POST `/api/razorpay/verify-payment` with all fields present but bad signature ⇒ 400 "Invalid signature".
- POST `/api/razorpay/verify-payment` with valid signature but `razorpayOrderId` not matching the booking's stored order ⇒ 400 "Order ID mismatch".
- POST `/api/razorpay/webhook` with body > 10 KB ⇒ 413.
- POST `/api/razorpay/webhook` with valid signature but `payment.order_id` unknown ⇒ 404.
- GET `/admin` as a logged-in non-admin ⇒ renders "Admin only" view (no redirect).
- GET `/admin` as anonymous ⇒ redirected to `/login?callbackUrl=/admin`.
- GET `/book/[non-existent-slug]` ⇒ 404.
- GET `/book/[archived-slug]` ⇒ 404.
- GET `/dashboard` as anonymous ⇒ `/login?callbackUrl=/dashboard`.
- GET `/cart` as anonymous ⇒ `/login?callbackUrl=/cart`.
- GET `/cart/pay-security?orderId=<other-user-order>` ⇒ redirect to `/dashboard` (the lookup is scoped by `userId`).
- GET `/book/[slug]/pay-security?bookingId=<other-user-booking>` ⇒ redirect to `/dashboard`.
- GET `/book/[slug]/pay-security?bookingId=<paid-booking>` ⇒ redirect to `/dashboard`.
- POST `createBooking` with honeypot filled ⇒ `?err=Spam+detected`.
- POST `createBooking` with bad phone ⇒ `?err=Phone number must be at least 10 digits`.
- POST `createBatchBookings` with malformed `cartItems` JSON ⇒ `?err=Cart+data+corrupted`.
- POST `createBatchBookings` with `cartItems: "[]"` ⇒ `?err=Cart+is+empty`.
- POST `createBooking` with `couponCode` invalid ⇒ `?err=<couponError>`.

### 10.6 Concurrency / race tests
- Two browser tabs both calling `create-order` on the same booking simultaneously: exactly one wins on the `razorpayOrderId` unique index, the other gets a clear error.
- `verify-payment` and `webhook` both fire for the same `payment.captured`: both succeed, only one writes the `paid` state, neither errors.
- Admin cancellation while a buyer is in the middle of paying: the `verify-payment` will see `status` is no longer `demo_ready`/`awaiting_payment` and return 400. But if the cancellation races *after* the read in `verify-payment`, the booking becomes `paid` despite being `cancelled` (see §9.12).
- A user logs out mid-checkout: the next API call returns 401.

### 10.7 Negative path / failure-mode tests
- `RESEND_API_KEY` missing ⇒ admin email silently not sent, booking still completes.
- `GOOGLE_SERVICE_ACCOUNT_KEY` missing ⇒ sheet append silently skipped, booking still completes.
- `UPSTASH_REDIS_REST_URL` missing ⇒ rate limiter logs a warning in prod, uses in-memory fallback. The next cold start resets counters.
- Razorpay API returns 5xx on `create-order` ⇒ error propagates to the buyer with a generic message.
- Razorpay API returns 4xx on `create-order` ⇒ error propagates to the buyer.
- Razorpay checkout.js fails to load (network blocked) ⇒ `Razorpay not defined` ⇒ "Razorpay checkout failed to load. Refresh the page." alert.
- User closes the Razorpay modal mid-checkout (security or final) ⇒ no DB change; buyer stays on the same page (or navigates to `/dashboard?payment=cancelled` for final payments; just stays put for security).

### 10.8 Mobile / responsive
- All pages render on 375px-wide viewports (single-column stacks, no horizontal scroll).
- Header nav collapses gracefully (no hamburger menu — verify whether that's a bug or by design).
- `BookingForm`, `CartCheckoutForm`, `PayButton`, `PaySecurityButton` are usable on touch.

### 10.9 Localization / internationalization
- Site is **English-only**. Prices display with `toLocaleString("en-IN")` (Indian numbering).
- Dates display with `toLocaleString("en-IN")` / `toLocaleDateString("en-IN", …)`.
- There is no i18n layer; no other locales are supported. Tests must not assume any.

---

## 11. What is NOT in the test scope (per the codebase, not the spec)

- Project source-code delivery (no file transfer feature exists).
- Refund workflow (no automated refund; admin changes status manually).
- Buyer-to-admin chat (no chat feature; admin uses email/WhatsApp externally).
- Mobile native apps.
- Multi-currency / multi-locale.
- Backup-restore / DR drills.
- Load testing beyond the rate limits documented above.
- A11y beyond what is described in §10.4.
- Visual regression testing.

---

## 12. Quick Reference: Constants

| Constant | Value | Where |
| --- | --- | --- |
| `PLAN_PRICES.basic` (paise) | `99,900` | `book/actions.ts`, `cart/actions.ts` |
| `PLAN_PRICES.complete` (paise) | `1,49,900` | same |
| `PLAN_PRICES.complete_call` (paise) | `1,99,900` | same |
| Delivery 2-day fee (paise) | `50,000` | same |
| Delivery 4-day fee (paise) | `10,000` | same |
| Delivery 6-day fee (paise) | `0` | same |
| Security deposit (paise) | `19,900` | hard-coded in `book/actions.ts` and `cart/actions.ts` and both `pay-security` routes |
| Security discount | `15%` | hard-coded in `book/actions.ts` and `cart/actions.ts` |
| Booking rate limit | `5 / hr` per IP | `book/actions.ts`, `cart/actions.ts` |
| Order creation rate limit | `100 / min` per IP | `api/razorpay/create-order/route.ts` |
| Verify payment rate limit | `30 / min` per IP | both verify routes |
| Login rate limit | `10 / 15 min` per IP | `login/page.tsx` |
| Feedback / custom-build rate limit | `5 / hr` per IP | `app/actions.ts`, `custom-build/actions.ts` |
| Body size cap (route handlers) | `10 KB` | every route |
| `bookingSchema` `notes` max | `2000` | validators |
| `customBuildSchema` `projectIdea` max | `2000` | validators |
| `customBuildSchema` `deadline` max | `100` | validators |
| `reviewSchema` `content` min | `10` chars | validators |
| `bookingSchema` `phone` regex | `^[0-9+\s-]+$` | validators |
| Default `supportPlan` | `"complete"` | validators |
| Default `deliveryDays` | `6` | client + DB |
| Default `coupon.minProjects` | `2` | schema + admin form |
| Admin notification email fallback | `aayushxverse@gmail.com` | `email.ts` |
| Resend from fallback | `DevProjects <onboarding@resend.dev>` | `email.ts` |
| LocalStorage cart key | `devprojects_cart` | `Header.tsx`, `CartCheckoutForm.tsx`, `PackageSelectorModal.tsx` |
| Auth pages | `/login` | `auth.ts` |
| Logout | `GET /api/auth/signout` | `Header.tsx` |
| Honeypot field name | `confirm_email` | every public form |
| Honeypot field id | `confirm_email` (custom-build), `feedback_confirm_email` (feedback) | varies |

---

## 13. Glossary

- **Booking** — a user's request to have a project built, with a `status` machine.
- **Standard booking** — no upfront payment, pay after demo.
- **Security booking** — ₹199 non-refundable deposit upfront, 15% discount on total.
- **Final payment** — the rest of the price paid via Razorpay after demo approval.
- **Coupon** — a percent-off code that requires N+ projects (existing + new) to apply.
- **Demo URL** — the `https://` link the admin pastes when marking the build as ready.
- **Support plan** — `basic` (₹999), `complete` (₹1,499), `complete_call` (₹1,999) per project.
- **Batch** — a multi-project cart booking.
- **Re-validation** — the `revalidatePath` calls that invalidate Next.js's router cache for a path so the next request re-fetches the data.
- **Paise** — Indian currency's smallest unit (1 INR = 100 paise).
- **Honeypot** — a hidden form field meant to be left empty by humans; bots that fill it are flagged.

---

## 14. Test-Sprint Sign-off Checklist

Before declaring the test sprint "done", the following must be exercised:

- [ ] All 7 seeded projects render on `/`.
- [ ] Each project detail page renders and "Book this project →" opens the package modal.
- [ ] Anonymous user redirected from `/dashboard`, `/admin`, `/book/*`, `/cart`, `/cart/pay-security` to `/login` with the correct `callbackUrl`.
- [ ] Logged-in non-admin gets "Admin only" view at `/admin`.
- [ ] Logged-in admin sees bookings, inquiries, reviews, coupons tabs with data.
- [ ] Booking flow: standard + security, with and without coupon, single project.
- [ ] Cart flow: batch (2+ projects), standard + security, with and without coupon.
- [ ] Pay-security: single and batch.
- [ ] Pay-final: after admin marks demo ready.
- [ ] Cancel booking: works in `pending | building | awaiting_security_payment`; fails otherwise. Triggers coupon recalculation.
- [ ] Webhook: valid signature, valid event, valid order, valid amount, security-deposit path and final-payment path.
- [ ] Webhook: invalid signature, invalid event, unknown order, wrong amount — all 4xx.
- [ ] CSP / HSTS / X-Frame-Options / X-Content-Type-Options / Referrer-Policy / Permissions-Policy headers present on every response.
- [ ] Env production guard: dev defaults leak ⇒ app refuses to start.
- [ ] Rate limits trigger at the documented thresholds.
- [ ] Honeypot blocks all public forms.
- [ ] XSS payloads are sanitized in storage and rendering.
- [ ] IDOR blocked on every payment route.
- [ ] Admin role enforcement on every admin action.
- [ ] Idempotency: `verify-payment` called twice with the same payment ⇒ exactly one `paid` update.
- [ ] Sheets and email integrations are best-effort: app still completes their respective flows when integrations are absent.
- [ ] Public feedback form: submit + admin approve + show on `/`.
- [ ] Custom-build form: submit + admin sees inquiry in `/admin` inquiries tab.
- [ ] Mobile rendering: 375px viewport is usable.

---

*End of Product Specification Document.*
