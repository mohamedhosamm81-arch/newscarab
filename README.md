# New Scarab Jewellery — owner and maintainer handbook

Release candidate **1.0.0-rc.1**. Customers scan a QR code to open the branch directory, official contacts, staff search and service-rating form. The private administration page manages shop content and customer feedback. Public pages support English, French, Polish, German, Portuguese, Spanish, Italian, Russian, Turkish, Dutch, Chinese, Japanese and Arabic; Arabic reads right-to-left.

## Release status and guides

- [Shop-owner guide in English and Arabic](CLIENT_GUIDE.md): everyday tasks, with screenshot placeholders.
- [Production operations](PRODUCTION.md): domain, backups, retention, restore and rollback.
- [Phase 4 evidence](PHASE4_REPORT.md), [Phase 5 documentation evidence](PHASE5_REPORT.md), [roadmap](roadmap.md), [changelog](CHANGELOG.md).
- **Not a release certification:** Phase 6 is outstanding. Phase 4 domain/HTTPS/www, backup inventory, published headers and auth callbacks remain **OPEN**. The first admin setup remains intentionally unused. No publication, production writes, email sending or setup submission is part of Phase 5.
- Owner-only first-login/MFA and real reset/invitation delivery remain unverified. Automatic rating notifications to the chosen staff member remain blocked until the owner verifies an email-sending domain. Saving a fallback recipient does not enable delivery.

## Architecture

```text
Customer phone / QR code
  -> / or /luxor (language redirect; preserves ?src=qr)
  -> /{lang} or /{lang}/branch/{slug}
     -> request-scoped language dictionary
     -> one public snapshot read -> optional 60-second edge cache
        -> Lovable Cloud database (public reads under row-level security)
     -> last-good browser snapshot / bundled shop fallback within ~3 seconds
     -> rating server function -> validation + atomic visitor limits -> database
     -> delayed /api/public/scans beacon (does not block navigation)

Owner -> /admin -> password change -> authenticator enrollment/verification
  -> protected browser reads/edits under database security
  -> protected server functions for sensitive account operations and AI drafts
  -> append-only activity log

Worker -> shared security headers; /robots.txt and /sitemap.xml
```

### Technology and folders

TanStack Start v1 / TanStack Router, React 19, strict TypeScript, Tailwind CSS v4, TanStack Query, Vite, shadcn/Radix controls, Zod, qrcode and Lovable Cloud (PostgreSQL, accounts and storage). Production server execution is an edge Worker, not Node; local Node behavior alone does not prove published compatibility. Vitest/Testing Library cover app rules, Playwright covers browser checks, and autocannon drives isolated load tests. Package versions are in `package.json` / `bun.lock`.

```text
src/routes/                   Public language pages, admin and recovery, public APIs
src/features/admin/           Access gates, administration tabs, server functions
src/features/i18n/            Language registry and request-scoped translations
src/features/feedback/        Rating form and recipient handling
src/features/shared/          Public snapshots, caching, scan tracking, limits
src/components/               Shared UI and pagination
src/locales/{code}/common.json Interface strings for each language
src/data/seed.ts              Exact bundled shop-data fallback
src/lib/                      Site URLs, search files, headers, CSV safety
src/server.ts                 Worker entry and response handling
src/start.ts                  Server-function request middleware
src/integrations/             Generated Cloud integrations; do not edit
src/test/                     Shared unit tests (feature tests also sit by source)
drizzle/migrations/           Database schema and security changes
e2e/                          Loopback-only full account/CRUD tests
tests/auth/                   Disposable database handover tests
tests/load/                   Disposable database/HTTP load harness
public/                       Static public files
```

## Run locally

Requirements: Bun; local PostgreSQL binaries for the optional isolated suites. A full account E2E run additionally needs a disposable local Auth service, not just PostgreSQL.

```sh
bun install
bun run dev
bun run test
```

Use the address printed by Vite. The Lovable preview already runs its own server; do not start a duplicate there. For an independent working copy, use approved public backend configuration or a disposable local stack. Do not extract managed private credentials to make a local copy work.

### The verify command

```sh
bun run verify
```

Runs lint, TypeScript checking with `tsgo`, unit/UI tests and a production build, stopping on the first failure. It does **not** call setup, create hosted users, test hosted email, load-test production, certify DNS/backups or replace a security scan. The command can fetch the TypeScript native checker through Bun. Inside Lovable, automated checks handle build/typechecking; use their results instead of manually duplicating those checks.

Additional safe checks:

```sh
bash tests/auth/run-isolated.sh
bash tests/load/run-isolated.sh
```

Both wrappers refuse an occupied loopback port and destroy their temporary databases, including on failure. `bun run test:e2e` refuses hosted backends and must use a disposable, fully migrated local Auth stack. Never aim a writing test at the shared preview/live database. See [auth test boundaries](tests/auth/README.md) and [load commands and limitations](tests/load/README.md).

## Environment variables

All examples in `.env.example` are deliberately blank. Cloud injects managed connection settings. Do not edit generated `.env` or integration clients, paste keys into chat, or put a privileged key in a browser variable.

| Name                                                                             | Purpose / ownership                                                                                                                              |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `VITE_SITE_URL`                                                                  | Owner-approved HTTPS origin only: no path, query or credentials. Public metadata/search/QR default. Blank uses relative/request-origin metadata. |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID` | Generated public browser configuration supplied by Cloud; identifiers are not admin credentials.                                                 |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`          | Managed server-only connection configuration. The privileged credential is not available for owner retrieval; never export it into source.       |
| `LOVABLE_CRON_SECRET`, `LOVABLE_CRON_SECRET_PREVIOUS`                            | Optional integration-managed scheduler credentials; keep private.                                                                                |
| `E2E_APP_URL`                                                                    | Optional app target for a disposable local account-test environment; backend must be loopback.                                                   |

Exclude working environment/secret files, dependencies, generated output and repository metadata from source handovers; retain the blank `.env.example`. Historical secret absence is **NOT VERIFIABLE** from this documentation pass. Existing managed ignore-file limitations remain open; see PRODUCTION.md.

## Publishing and custom domain

1. Finish Phase 6 and owner-only checks. Confirm the public address and audience; do not use a preview address for permanent printed QR codes.
2. In Lovable choose **Publish**, review the address/audience and explicitly publish. Later updates use **Publish changes**; preview changes alone do not update the published app. This task does not authorize publication.
3. For a custom domain (paid-plan feature), use **Project → Settings → Domains** or **Publish → Add domain → Connect existing domain**. Use an owner-approved name; the proposed `welcome.newscarab.com` is not connected. Apply exactly the shown DNS records without changing unrelated email/website records.
4. Wait for domain verification and SSL. Only a published app serves on that domain. Set a live domain as primary if wanted; Lovable redirects other connected domains with **302**, not 301. Root-domain setup offers a www redirect. Check path/query preservation and HTTPS; DNS alone does not establish a working redirect.
5. Set `VITE_SITE_URL` to the verified HTTPS origin and publish that change. Check canonical/hreflang/OG URLs, sitemap, QR targets, headers and account-email callbacks on the final host. Auth return URLs use the current site origin, not `VITE_SITE_URL`; configure the allowed final-origin paths in Cloud Auth settings.

Detailed checks and cautions: [PRODUCTION.md](PRODUCTION.md). Domain/backup/published checks remain open even after the documentation is complete.

## First admin, password and authenticator

These steps are **owner-only**, not test instructions:

1. Configure a private `ADMIN_SETUP_KEY` of at least 32 characters through the secure secrets form and keep it privately; absence locks setup. Open `[SITE ORIGIN]/admin/setup` when ready to secure the shop account. Enter the **Owner setup key**, your own real email and a password of at least 12 characters, then **Create admin account**. Never paste the key here. Setup closes permanently after the first successful claim, including if accounts are later removed; remove the key afterward without resetting the latch.
2. Open `[ADMIN URL]` (the complete address ending in `/admin`) and **Sign in**. Complete **Step 1 · Change your password** using a different password of at least 12 characters. Data remains locked until the change succeeds.
3. Complete **Step 2 · Enable your authenticator**: **Enable authenticator**, scan the code privately in an authenticator app, enter its six-digit code and **Confirm**. Never photograph/share the enrollment QR, password or codes in chat or these documents.
4. Sign out and back in, confirming the authenticator prompt. Sessions end after 30 minutes of inactivity and sign-out clears private cached data.
5. In **Security → Admin accounts**, enter **New admin email** and **Your current password**, then **Send invitation**. The invitee follows their own email link, chooses a password and enrolls their own authenticator. Keep a second trusted admin as an access-continuity precaution.

**Forgot password? → Send reset email** uses `/reset-password` on the current site. Recovery does not bypass MFA. A second admin can manage shop content and invitations if someone loses a device, but cannot reset that person's authenticator through this interface. Contact `[SUPPORT CONTACT]` for account recovery; never reopen setup or weaken MFA. **Remove access** requires the current password and cannot remove the last admin; it removes the role, not the sign-in account.

## Managing shop content

- **Staff:** choose **Branch**, use **+ Add** in the appropriate department, enter the full name. Edit **Name**, **Title override**, **Email** or **Phone (01…)**, then **Save**. Use **↑ / ↓** within a department, not drag-and-drop. **Deactivate / Activate** hides/restores without deleting. **Delete** needs typed `DELETE` and is permanent; prefer hiding. Adding a valid email makes the public email button available. Copy names, emails and numbers exactly, including intentional spellings; do not invent the two missing staff emails.
- **Branches:** edit **name**, **address**, **email**, then **Save**. **Set Coming Soon / Open branch** controls opening status; **Deactivate / Activate** controls visibility. **New branch** needs slug/name/address/email and starts Coming Soon.
- **Links:** edit **Label** and **URL (https only)**, then **Save**; **Hide / Show** changes visibility. There is no add/reorder-links control. Do not restore the removed social channel.
- **Translations:** select **Item**, language, fields and **Save [LANG]**. A red dot means missing translation; English is used. This edits branch name/address, link labels, **Site subtitle** and **Company email button**, not every interface string. **Languages shown to visitors** toggles visibility; English remains enabled.
- Public reads may retain older content for the 60-second cache interval; refresh after waiting before assuming a save failed. During outages, the bundled fallback can be older than admin edits.

### Adding a language (maintainer task)

Copy `src/locales/en/common.json` to `src/locales/{code}/common.json`, translate values without renaming keys, and add one entry in `src/features/i18n/registry.ts` with code, native name, direction and fonts. Follow the existing registry format. Run unit tests for identical key sets; verify selection, metadata, phone/email direction and narrow-screen layout. Ask a native speaker to review wording. No new language was added in Phase 5.

## Ratings inbox and replies

**Ratings** filters by **Branch**, **Rating**, **Status**, **Language**. Browse pages; choose **new**, **read** or **resolved** as appropriate. **Export CSV** downloads all matching records across pages, not just the current page; clear filters for a full ratings export. It is not a full database backup and does not include saved reply drafts.

For a response choose **Draft a reply**, review/edit the suggested text, **Save draft** or **Approve**. Approval enables **Copy** and, when the customer left suitable contact information, **Open in email** or **Open in WhatsApp**. Those open external apps; you still review and send there. Approval is not proof of sending or delivery. With no contact, only copying is available. AI drafts/translations may fail or be wrong; never approve unchecked wording.

**Fallback recipient for ratings** sets a recipient for future notification handling; automatic staff notifications are still blocked pending a verified sending domain. Do not promise staff that saving it sends messages.

## Visits and QR printing

**Visits** shows **Today**, **7 days**, **30 days**, **From QR**, a daily chart and branch/source/language breakdowns. Day buckets use UTC. Counts are recorded browser sessions, not guaranteed unique people or every physical scan; blocked tracking/network failures can lower totals.

In **QR code**, check **Site address**, select **Luxor branch** or **Home**, inspect **Encodes:**, then **Download PNG** (1024 px) or **Download SVG** (vector). Only `/luxor?src=qr` and `/?src=qr` are supported, letting visitors choose their language automatically. A blank configured origin defaults to the browser's current host: replace a preview host with the verified live host before downloading final codes.

Use SVG for large print, keep the white border and dark-on-light contrast, avoid stretching, cropping, overlays or reflective lamination. Start around 3–4 cm square for close counter viewing, enlarge for greater distance, and test the actual printed size on multiple phones before ordering copies. This is printing advice, not a tested minimum. Keep the destination domain under owner control.

## Load testing and capacity

[tests/load/README.md](tests/load/README.md) records the isolated run: 200 connections, zero errors, public p97.5 52 ms; 300 scan writes p95 276 ms; 20 ratings p95 31 ms. These are local harness results, **not a hosted capacity promise**. Limits are 20 ratings/hour and 300 scan events/hour per hashed visitor key; random browser IDs help separate shared-Wi-Fi customers, but blocked storage and identifier rotation remain limitations.

Only with owner authorization, start an off-peak **read-only** published check at `/api/public/data?locale=en`, five connections for ten seconds, inspect errors/latency, then step up cautiously as documented. Stop on errors/timeouts or rising latency. Never send scan/rating bursts or setup calls to production. Writing load tests need an isolated staging environment. Current plan quotas and published capacity remain unverified; likely first pressure is uncached database round trips and scan write throughput.

## Backups, retention and rollback

Cloud documentation describes daily database snapshots retained roughly 14 days, excluding storage files. Actual snapshot inventory, newest UTC time and restore readiness here remain **OPEN / NOT VERIFIABLE**; owner must inspect Cloud Backups. Database exports contain sensitive accounts/data and belong in private storage, never source or chat. Ratings CSV is not a replacement for a full backup.

**Purge data older than 12 months** is a confirmation-protected manual deletion, implemented as older than **365 days**, not an automatic schedule. Export and get owner approval first. It applies to all qualifying ratings, not only the inbox filters. Rate-limit cleanup is hourly for rows older than 24 hours. Activity stays append-only. Nothing was purged during Phase 5.

For code rollback use Lovable **History → select version → Revert**, check schema compatibility and preview, then explicitly publish changes. Code rollback does not restore database data/migrations. Database restore is separately destructive: preserve current data/storage privately, select the right environment/snapshot, obtain approval, expect downtime and loss of newer writes. Follow [PRODUCTION.md](PRODUCTION.md); never reset the one-time setup latch.

## Monitoring and troubleshooting

- Review **Ratings**, **Visits**, **Activity** and Cloud health/error diagnostics. Keep operational error reporting; do not hide errors to make checks appear green.
- Login rejected: check address/password; use **Forgot password?**. A generic message intentionally does not reveal which addresses exist. Check spam, then `[SUPPORT CONTACT]`. Never send credentials or authenticator screenshots.
- Code rejected: select the correct authenticator entry and enable automatic phone time; retry with the next code. A password reset does not replace a lost authenticator.
- Save fails: confirm session/password-change/MFA completion, check field values and connectivity, then retry. Persistent errors go to `[SUPPORT CONTACT]` with time/page/error wording only.
- Public details look old: wait through caching and refresh; a fallback may be shown during outages. Check Cloud availability without changing the seed data to mask the issue.
- Feedback fails: retain the customer's text and retry after connectivity returns; respect translated rate-limit messages. Never test by repeatedly submitting real ratings.
- QR fails: verify **Encodes:** uses the correct live HTTPS host, test the printed size/border and confirm the chosen page works on a phone.

## Security notes

Public access is limited by database row-level security, not hidden controls. Admin access requires role, verified authenticator and completed password change in `is_mfa_admin()`. Sensitive invitations/removals require current-password verification; direct public writes remain denied. Account enumeration is limited; CSV neutralizes formulas, and saved links reject unsafe schemes. Response headers protect public/private/error pages, with preview embedding allowances documented in PRODUCTION.md. AI-provided text is a draft only. No self-service MFA reset or recovery-code UI is promised.

## Credentials

**Credentials are never stored in this repository and are handed over privately.** This is the handover policy, not a claim that every historical repository version has been audited. The owner creates the first account themselves; documents use placeholders only. Passwords, authenticator enrollment secrets/codes, sessions, database exports and private keys must not appear in source, migrations, logs, screenshots or chat. Ask `[SUPPORT CONTACT]` to complete the private support/contact handover; no real support identity has been invented.

## Official platform references

- [Publish and update](https://docs.lovable.dev/features/publish)
- [Custom domains and primary redirects](https://docs.lovable.dev/features/custom-domain)
- [Cloud backups and exports](https://docs.lovable.dev/features/database-backups)
- [Code version history](https://docs.lovable.dev/features/projects/history)

Platform instructions were checked against official documentation on 2026-10-30; plan-specific quotas and actual hosted checks are not established by those instructions.
