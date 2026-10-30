# New Scarab Jewellery — QR digital hub

Mobile-first site customers open by scanning the QR code in the Luxor shop: official links, branches, staff directory, service rating, and a private admin panel. 13 languages (en, fr, pl, de, pt, es, it, ru, tr, nl, zh, ja, ar; Arabic is right-to-left).

## Architecture
- **TanStack Start (React 19 + TypeScript strict) + Tailwind v4**, running on an edge worker. Pages: `/{lang}`, `/{lang}/branch/{slug}`, `/admin`, `/admin/setup`. `/` and `/luxor` redirect to the visitor's language and keep `?src=qr`.
- **Lovable Cloud** (Postgres + Auth). Row-level security on every table; the public can only read active branches, staff, links, settings and translations. Ratings use a validated server function; visits use a delayed same-origin beacon. Atomic hashed rate limits allow 20 ratings/hour and 300 visits/hour per visitor; random browser IDs separate customers on shared Wi-Fi.
- `src/features/*` — feature folders (i18n, branch, feedback, admin, shared). `src/locales/{code}/common.json` — interface texts. `src/data/seed.ts` — bundled copy of the shop data, shown if the database is slow (>3 s) or down.
- Every change made in the admin is recorded by database triggers in an append-only activity log.

## Run
`bun install`, `bun run dev`, `bunx vitest run` (tests).

## Load testing
Run `bash tests/load/run-isolated.sh` with local PostgreSQL binaries installed. It creates and destroys a disposable local database and never calls production setup or writes production rows. See [safe commands, results and capacity caveats](tests/load/README.md). Published hosting capacity has not been load-tested.

## Create the admin and enable 2-step sign-in
1. Open `/admin/setup` once and create the admin (password ≥ 12 characters). After that, setup is closed for good. Public sign-up is disabled.
2. Sign in at `/admin`. **Step 1 · Change your password** requires a different password of at least 12 characters; admin data remains locked until the change succeeds.
3. **Step 2 · Enable your authenticator**: click **Enable authenticator**, scan the code with an authenticator app, enter its 6-digit code, then **Confirm**. Admin data stays locked until authenticator verification succeeds. From then on, every sign-in asks for the 6-digit code.
4. The admin is signed out automatically after 30 minutes of inactivity, including during handover. Sign-out clears private cached data.

## Password recovery and a second admin
- **Forgot password?** on `/admin` sends a standard account-recovery email to `/reset-password` on the current site. Recovery does not remove the authenticator requirement. Keep a second trusted admin for recovery if one person loses their device.
- **Security → Admin accounts**: enter the new admin's email and your current password, then **Send invitation**. The invited admin chooses a password using the email link, then enables their own authenticator. No temporary credentials are generated or stored by the app.
- Enter your current password before **Remove access**. The last admin cannot be removed, even by simultaneous requests. This removes the role, not the underlying sign-in account. Setup never reopens after the first successful claim.
- Hosted checks: email/password login is enabled; the current preview domain and all its paths are on the allowed redirect list. No custom sending domain is configured; default Cloud Auth email is used. Actual email delivery, invite acceptance, password recovery with MFA and published-domain redirects are **NOT VERIFIABLE** until the owner creates an account and tests a real email. No email was sent during this phase.
- Safe checks: `bunx vitest run` and `bash tests/auth/run-isolated.sh`. The latter destroys its local database after the run. Existing `bun run test:e2e` refuses hosted backends and requires a disposable local Auth stack; it was not run against production.

## Edit staff, branches, links
Admin → **Staff**: edit name, title, email, phone; ↑/↓ to reorder; Deactivate hides a person without deleting. Adding an email to someone makes the Email button appear on the public page automatically.
Admin → **Branches**: edit details, toggle Coming Soon, add a new branch. Admin → **Links**: only `https://` links are accepted.

## Languages
- Admin → **Translations**: edit branch names, addresses, link labels and the subtitle per language (red dot = missing, English is shown instead), and turn languages on/off (English always stays on).
- Interface texts live in `src/locales/{code}/common.json`. **To add a language:** copy `en/common.json` to a new folder, translate it, and add one entry to `LOCALES` in `src/features/i18n/registry.ts` (code, native name, direction, fonts). Tests check that every file has the same keys.

## QR code
Admin → **QR code**: download PNG or SVG for print. The default address comes from `VITE_SITE_URL` (current browser origin when unset). The code points to `/luxor?src=qr` or `/?src=qr` on that address so each visitor lands in their own language. Print final codes only after the verified public domain is live.

## Custom domain
The proposed `welcome.newscarab.com` is not configured. Connect an owner-approved domain in Project Settings → Domains and set `VITE_SITE_URL` once for metadata, sitemap, robots and QR defaults. See [production configuration, HTTPS and redirect checks](PRODUCTION.md).

## Backups and data retention
Cloud documents daily database snapshots with up to roughly 14 days' retention; actual snapshots here remain unverified. Storage files are not included, and restores lose newer data and revert schema. See [backup/export, restore and rollback instructions](PRODUCTION.md). The Ratings purge is manual, confirmation-protected and currently uses a 365-day cutoff; no production purge was run. Rate-limit cleanup runs hourly for records older than 24 hours.

## Security notes
- Admin rights live in a separate roles table. The database requires `is_mfa_admin()` (role + verified authenticator + completed password change); hiding the admin page is not the protection.
- The service-role key is server-only. Server errors return codes, never internals.
- Links accept only `https://`; `javascript:`/`data:` are rejected at save time and at display time. CSV exports neutralise spreadsheet formulas. No raw HTML rendering anywhere.
- Response headers: Content-Security-Policy, Referrer-Policy, X-Content-Type-Options, Permissions-Policy, HSTS. `frame-ancestors` allows the Lovable editor so the preview keeps working; tighten it to `'none'` if you stop editing in Lovable.
- Leaked-password check is on; signed-in password changes require the current password.
