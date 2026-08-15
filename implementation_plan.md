# Ready-to-Implement Plan: Secure Deliveries and Project Media

## Scope

Implement only two features: customer delivery of links, notes, and ZIP source archives; and admin-managed project media (PNG, JPEG, WebP, GIF). Favicon work is excluded.

Use Vercel Blob for both initially. The package is already installed. All storage access must be behind a provider-neutral adapter so Cloudflare R2 can replace it later without changing UI, booking, authorization, or delivery logic.

## Security model

- Delivery item types: link, note, file.
- Links must be absolute HTTPS URLs with no embedded credentials.
- Notes are sanitized with stripHtml and rendered as ordinary text only.
- ZIP archives are private objects. The DB stores a neutral storage key and provider name, never a public URL.
- A protected download route verifies the booking owner or an admin before issuing a short-lived signed URL.
- Delivery emails contain only a dashboard link, never file URLs.
- Project media is public object storage because catalog images are public.
- Limits: ZIP 100 MB; media 5 MB; at most 10 delivery items per booking; at most 10 uploads/admin/10 minutes.
- Do not trust client MIME type, filename, Blob URL, or pathname. Validate file signatures server-side and create UUID-based paths.

## Migration prerequisite

The worktree already has an uncommitted drizzle/0004_wise_ser_duncan.sql containing delivery/media changes while src/db/schema.ts does not match it.

1. Determine whether 0004 has been applied to a shared or production database.
2. If not applied, replace its uncommitted generated artifacts with one clean migration generated from the final schema.
3. If applied, do not edit it; add the next migration for corrections.
4. Do not create another 0004. Align schema.ts, generated SQL, Drizzle journal, and snapshot before UI work.
5. The existing delivery_item_type enum should contain link, note, and file. If it is already applied, add file with ALTER TYPE ... ADD VALUE IF NOT EXISTS 'file'.

## Database schema

Add nullable mediaKey and mediaProvider columns to projects. mediaKey is the source of truth and null preserves the current /public/projects/<slug>.png fallback. Set mediaProvider to vercel initially. Generate public media URLs through the storage adapter, not from the database. If a previously applied migration already added mediaUrl, retain it only for compatibility and derive/update it from mediaKey.

Add/align booking_delivery_item:

- id UUID text primary key
- bookingId FK to bookings with cascade delete
- type delivery_item_type enum
- label text
- value text: HTTPS URL for link, sanitized text for note, private storage key for file; add nullable storageProvider text for file (initially vercel)
- originalFilename nullable text and sizeBytes nullable integer for file display
- sortOrder default 0 and createdAt default now
- index on booking_id
- export BookingDeliveryItem and NewBookingDeliveryItem

## Configuration and shared helpers

Add optional BLOB_READ_WRITE_TOKEN to src/lib/env.ts. Upload/download endpoints must return a clear server error if it is missing. Configure it in every Vercel environment. Add the exact public Blob hostname to images.remotePatterns in next.config.ts.

Create server-only src/lib/uploads.ts for admin authorization, rate limiting keyed by authenticated admin ID, safe filename normalization (no paths/control characters, max 150 chars), signature validation, and generated paths:

- delivery/<bookingId>/<uuid>.zip
- projects/<uuid>.<validated-extension>

## ZIP upload and download

Create POST /api/admin/bookings/[bookingId]/delivery-upload:

1. Authenticate admin, apply rate limit, and load the booking.
2. Accept one file, enforce 100 MB, require .zip as a usability check, and validate ZIP magic bytes server-side.
3. Upload with access private, content type application/zip, and generated path.
4. Return only storage key, filename, and sizeBytes to the authenticated admin.
5. If the later delivery-item save fails, best-effort delete the newly uploaded Blob.

If route request limits make 100 MB impractical, use a Vercel Blob client upload with a server-issued booking-bound upload token. Its completion callback must repeat authorization and booking binding.

Create GET /api/deliveries/[itemId]/download:

1. Authenticate and join the item to its booking.
2. Permit only booking owner or admin; otherwise return 403/404.
3. Require file item type.
4. Ask the storage adapter for a short-lived signed URL for the stored private key and redirect.
5. Set Cache-Control: private, no-store.

Do not expose signed/private Blob URLs in rendered HTML, emails, or JSON.

## Delivery actions and email

In src/app/admin/actions.ts add admin-only addDeliveryItems(formData) and deleteDeliveryItem(itemId).

addDeliveryItems uses Zod to validate structured input; caps labels at 100 and note/value fields at 2,000; checks existing plus new items are at most 10; rejects non-HTTPS/credential URLs; sanitizes notes; and accepts files only if their storage key matches the generated booking prefix. Insert items and mark the booking delivered in one DB transaction. Send email after commit, log email failure, and revalidate /admin and /dashboard.

deleteDeliveryItem must load the row, delete it, then best-effort delete its private object through the storage adapter if it is a file. It must never accept a storage key from the browser.

Remove/disable the current generic Mark delivered button in AdminBookingRow. It bypasses delivery items and email. Delivery must use the atomic action. Any retained zero-item legacy action needs explicit confirmation and sends no email.

Add sendDeliveryEmail in src/lib/email.ts with project name and configured dashboard URL only.

## Project media

Create POST /api/admin/projects/media. Authenticate admin, rate limit, validate image signature and 5 MB limit, upload public media through the adapter using a generated key, and return the key plus its current public URL to the editor.

Update createProject/updateProject to accept only a validated application-owned media key. Persist mediaKey and mediaProvider; derive public URLs through the adapter. On replacement update DB first, then best-effort delete the old object through the adapter. Add deleteProjectMedia(projectId): authorize, load project, clear mediaKey/mediaProvider, then delete its loaded object. Never delete a browser-provided key or URL.

## UI

Admin booking panel: server-load existing items, show safe truncated previews/delete controls, add Link/Note/ZIP controls, upload ZIP first, then submit returned storage key/metadata to the delivery action. Disable Deliver project & notify customer until a valid item exists, with inline errors.

Customer dashboard: server-load delivery items and create DeliveryCard.tsx. Links open safely with rel=noopener noreferrer and can be copied. Notes are escaped expandable text. Files show filename/size and link to the protected download route. Preserve the legacy message for delivered bookings without items.

Project editor: add media preview, progress, removal, and early client validation; set hidden mediaKey only after upload succeeds. The server resolves mediaKey through the adapter and passes the public URL to ProjectVisual.tsx, which falls back to /projects/<slug>.png; use unoptimized for GIF to preserve animation.

## Data integrity

Object-storage operations are outside DB transactions. Persist new DB state before deleting replacements; delete newly uploaded ZIP on failed item persistence; log failed cleanup by record ID/storage key; optionally schedule cleanup of unreferenced objects older than 24 hours.

## Implementation order

1. Reconcile migration state and generate/verify migration.
2. Add schema/types, env validation, Blob host config, and the provider-neutral storage adapter/helpers.
3. Build private ZIP upload/download with auth, limits, and signature checks.
4. Build delivery actions/email and remove bypass.
5. Build admin delivery UI and customer DeliveryCard.
6. Build media upload/update/delete and catalog fallback.
7. Configure Vercel variables, test staging, then enable production uploads.

## Verification

- Apply migration to staging after reconciliation; run npm run lint and npm run build.
- Verify booking owner download succeeds and another user cannot get a signed URL.
- Verify non-admin uploads/deletes fail.
- Reject renamed executable/PDF ZIPs, oversized ZIP/media, non-HTTPS links, and XSS notes.
- Verify DB holds a private ZIP storage key/provider and email holds dashboard URL only. Verify only src/lib/storage.ts imports @vercel/blob, so future R2 migration needs no UI/action/route rewrite.
- Verify PNG/JPEG/WebP/GIF upload, GIF animation, replacement/removal cleanup, and legacy fallback.
