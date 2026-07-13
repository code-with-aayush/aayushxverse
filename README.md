# DevProjects Catalog

A production-grade BTech final-year project catalog. Browse projects, pick a support package, pay a small security deposit, get a live demo, and pay the rest after approval.

**Live site:** https://devprojects.co (Vercel)

---

## Stack

- **Framework:** Next.js 16 (App Router) · React 19 · TypeScript
- **Styling:** Tailwind CSS v4 + custom design tokens in `src/app/globals.css`
- **Database:** Neon Postgres (serverless) via Drizzle ORM
- **Auth:** NextAuth v5 (Google OAuth, JWT session strategy)
- **Payments:** Razorpay (orders + webhooks + signature verification)
- **Email:** Resend (transactional)
- **Sheets:** Google Sheets API (booking ledger backup)
- **Rate limiting:** Upstash Redis (sliding window) with in-memory fallback for dev
- **Validation:** Zod (every form input, with HTML-strip transforms)
- **Hosting:** Vercel

---

## Local development

```bash
# 1. Install deps
npm install

# 2. Copy env template and fill in real keys
cp .env.example .env.local

# 3. Push the schema to your Neon dev branch
npm run db:push

# 4. Seed sample projects
npm run db:seed

# 5. Run the dev server
npm run dev
```

The app boots without real keys (dev fallbacks are wired into `src/lib/env.ts`) but Google login and Razorpay will not work until you set real keys.

### Required env vars

| Variable | Required in prod | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Neon Postgres connection string |
| `NEXTAUTH_SECRET` | yes | Random 32+ char string for JWT signing |
| `AUTH_GOOGLE_ID` | yes | Google OAuth client ID |
| `AUTH_GOOGLE_SECRET` | yes | Google OAuth client secret |
| `RAZORPAY_KEY_ID` | yes | Razorpay key id (test or live) |
| `RAZORPAY_KEY_SECRET` | yes | Razorpay key secret |
| `RAZORPAY_WEBHOOK_SECRET` | yes | Razorpay webhook signing secret |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | yes | Same Razorpay key id (browser bundle) |
| `RESEND_API_KEY` | no | Email sending |
| `RESEND_FROM_EMAIL` | no | From address (e.g. `DevProjects <you@yourdomain>`) |
| `ADMIN_NOTIFICATION_EMAIL` | no | Where new-booking emails go |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | no | Service account JSON for Sheets append |
| `GOOGLE_SHEET_ID` | no | Target Google Sheet id |
| `UPSTASH_REDIS_REST_URL` | **strongly recommended in prod** | Rate-limit backing store — see [Rate limiting](#rate-limiting) |
| `UPSTASH_REDIS_REST_TOKEN` | **strongly recommended in prod** | Rate-limit auth token |

`src/lib/env.ts` will refuse to start in production if any required var is still on a dev default. If the deploy fails with a "Refusing to start" error, you forgot to set one of the above in the Vercel project.

---

## Scripts

```bash
npm run dev         # local dev server
npm run build       # production build
npm run start       # serve the build
npm run lint        # eslint
npm run db:generate # generate a new migration from schema changes
npm run db:push     # apply schema to the configured DATABASE_URL
npm run db:seed     # insert sample projects
```

---

## Project layout

```
src/
  app/                  # Next.js App Router
    api/                # route handlers (auth, razorpay webhooks)
    book/               # single-project booking flow
    cart/               # multi-project cart + checkout
    custom-build/       # custom-build request form (also embedded on home)
    dashboard/          # user dashboard
    admin/              # admin panel (role-gated)
    projects/[slug]/    # project detail pages
  components/           # Header, ProjectCard, ProjectVisual, etc.
  db/                   # Drizzle schema + client + migrations
  lib/                  # env, auth, razorpay, ratelimit, security, email, sheets, notify
  proxy.ts              # Next.js middleware (auth-gated route matcher)
```

---

## Security notes

- All public form submissions are Zod-validated, HTML-stripped, rate-limited, and honeypot-gated.
- Razorpay signatures are verified with `crypto.timingSafeEqual` for both the order-verify and webhook paths.
- Webhook amounts are re-validated server-side and against Razorpay's order endpoint — client-supplied amounts are never trusted.
- Booking ownership is checked on every payment route (`create-order`, `verify-payment`, `verify-security`).
- Admin role is enforced both at page render and inside every admin server action.
- CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and Permissions-Policy are set in `next.config.ts`.

## Rate limiting

Booking, payment, and contact endpoints are rate-limited per IP via `src/lib/ratelimit.ts`. There are two backends:

- **Upstash Redis** (used when `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` are set) — sliding-window counters, shared across all Vercel serverless instances. This is the only correct choice in production.
- **In-memory `Map`** (fallback) — per-process, per-cold-start. **Resets on every cold start and is not shared across Vercel instances.** A determined attacker can spam booking endpoints until a single warm instance happens to have them in its map. Acceptable for local dev, not for production.

In production without Upstash configured, the app will log a warning on every cold start and silently use the in-memory fallback. To set it up:

1. Create a free Upstash Redis database at <https://console.upstash.com>.
2. Copy the REST URL and REST token from the database details page.
3. Add both as env vars in the Vercel project (Production + Preview), then redeploy.

Upstash's free tier is more than enough for this app's traffic.

---

## Deploy

Push to GitHub, import into Vercel, set every env var from the table above in the Vercel project (Production + Preview), push the schema to your production Neon branch (`npm run db:push` against the production `DATABASE_URL`), and Vercel will auto-deploy on every push to `main`.
