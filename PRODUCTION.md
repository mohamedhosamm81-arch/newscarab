# Production configuration and safe operations

## Status

Release candidate 1.0.0-rc.1, not published. No custom domain is connected. Do not print final QR codes or claim readiness until the remaining handover and final-certification checks pass. Phase 4 does not create an admin, purge data, restore a backup or publish.

## One public address

Set `VITE_SITE_URL` to the owner's verified HTTPS origin (for example a subdomain they own), without a path, query or credentials. This one value feeds canonical URLs, Open Graph URLs, hreflang alternates, generated `/sitemap.xml`, `/robots.txt` and the QR tool's default. The value is public, never a secret. With it unset, page metadata is relative and search files use the request origin, so the preview does not advertise the unrelated company website as this hub's production address.

Keep the client's official website link and company email unchanged: these are business contacts, not deployment settings. QR output uses `/luxor?src=qr` or `/?src=qr`, not a language-prefixed address. Scan the final printed PNG/SVG on real phones after the domain works. Auth callbacks intentionally use the current request/browser origin; ensure the final origin and all paths are in **More → Users → Auth settings → Advanced → Redirect URLs** after publishing.

### Domain and HTTPS

1. Owner confirms ownership of the desired subdomain, such as the previously proposed `welcome.newscarab.com`; this is an example, not a configured domain.
2. Connect it in **Project Settings → Project → Domains** or **Publish → Add custom domain**. Apply exactly the DNS records shown there; do not replace unrelated mail/website records.
3. Set the public-origin value and verify DNS/HTTPS. A connected domain serves no app until publishing.
4. If an additional `www` host is wanted, connect and secure it too. Lovable's root-domain connection offers a www redirect; a live domain can be made primary in **Domains → ⋯ → Set as primary**, and other connected domains redirect to it with HTTP 302 (not 301). A permanent 301 needs a separate redirect-capable provider, not merely a DNS record. Check that the chosen redirect preserves path and query. Actual www redirects and TLS remain unverified here.
5. Publish only on the owner's explicit instruction after final certification, then inspect canonical, alternates, sitemap, auth links and QR destination on that host.

## Environment

`.env.example` lists public, server and optional local-test names with blank values. Cloud injects its managed backend configuration and private credentials; do not retrieve private service credentials or copy them into source, documents or chat. Never use `VITE_` for privileged credentials. Do not edit generated `.env` or integration clients.

The template's `.gitignore` is managed read-only here; it could not be changed. Before any independent repository export, exclude `.env`, `.env.*` except `.env.example`, `.dev.vars`, dependencies, generated output and repository metadata. A local working `.env` is not evidence that it is committed. Repository-wide historical secret absence is NOT VERIFIABLE in this phase; no private credential was read, printed or added. The pre-publication follow-up verifies these exclusions in a temporary allowlisted source candidate and supplies a candidate-only ignore file; it does not certify raw platform exports. See PHASE4_PREPUBLICATION_CHECKS.md and reinspect any final delivery.

## Security headers and limitations

The Worker applies Content-Security-Policy, Referrer-Policy, X-Content-Type-Options, Permissions-Policy and HSTS on normal and catastrophic error responses. Admin, setup and recovery responses additionally have `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`. Public data cache behavior and immutable hashed-asset caching remain intact.

- CSP blocks objects, restricts base/form origins, and allows the fonts and backend connections in use. Inline scripts/styles remain permitted because the current SSR/hydration and styling need them; nonce-based strict CSP has not been implemented or certified.
- `frame-ancestors` deliberately allows Lovable preview embedding. X-Frame-Options DENY/SAMEORIGIN and isolation headers are not added because they conflict with editor embedding; do not weaken the existing CSP to work around preview problems.
- HSTS remains one year with subdomains; verify HTTPS on every affected host before relying on it. It is not preloaded and does not provision certificates.
- Hosting/CDN may handle static responses or TLS before the Worker; published asset headers and TLS must be checked after publishing. Do not claim platform-wide header control from local checks alone.
- Operational error diagnostics remain; no debug console output/TODO markers were found in application source. Do not remove monitoring to conceal failures. Public errors remain generic.

## Backups, retention and restore

Cloud documentation describes one automatic database snapshot daily, retained up to roughly 14 days. Backups cover schema/data, not storage files. Arbitrary point-in-time recovery is not available; restore targets are daily snapshots only. Actual backup count, newest timestamp and recoverability for this project are NOT VERIFIABLE by an agent tool: the owner must inspect **More → Database → Manage → Backups**, record the latest UTC timestamp privately, and verify the desired snapshot exists.

Before any restore, choose the intended environment if Test/Live choices exist. This project currently uses one shared backend for preview and production; restoring it affects that backend. No restore was attempted.

1. Pause business/admin edits and tell affected users there will be downtime.
2. Preserve current state using **More → Database → Manage → Settings → Export project data → Export data → Database → Export → Start export**. Download the emailed export privately. It includes accounts/password hashes and must never be placed in this repository or chat. Export limits documented by Cloud: database up to 15 GB, file up to 5 GB, once per 24 hours; backend must be running.
3. Download storage files separately from **More → Storage**: neither snapshots nor the database export include them. Exports also exclude app function code, secrets and sign-in-provider configuration; preserve those privately through their appropriate controls.
4. In **Backups**, choose the nearest earlier daily snapshot and **Restore to this backup**, only after explicit owner approval. Restore is permanent, loses all data written after that snapshot, reverts schema too, and makes the database unavailable for a few minutes. Taking an export first preserves current state; it does not make a restore automatically reversible.
5. Match app code to the restored schema, test public and authenticated flows, and repair schema mismatch only with a new approved additive change. Never reset the setup latch to recover an account. A remix copies structure, not business data, so it is not a recovery clone.

Ratings retention is owner-controlled: **Ratings → Purge data older than 12 months** asks for confirmation and currently removes rows older than 365 days. Export required ratings privately first; this is not an automatic scheduled purge. No purge was run. Rate-limit cleanup is scheduled hourly for records older than 24 hours; visits store a hashed rate-limit key rather than raw network identity. Activity is append-only and must not be deleted during cleanup.

## Code rollback

Before publishing, note the known-good Lovable version and its schema compatibility. Use Lovable version history to restore the appropriate app version, verify in preview, then publish changes only on owner instruction. Code rollback does not undo immediately applied database changes or recover deleted records. Prefer forward-compatible additive database repairs; a database restore is a separate destructive operation requiring the steps above. Do not run repository resets, rewrite migration history or consume `/admin/setup` during rollback.

## Safe verification

First-owner setup now requires server-only `ADMIN_SETUP_KEY` (32+ characters) before any privileged Auth/database calls. Missing configuration fails closed without consuming setup. Configure it only through the secure secrets form and enter it privately in **Owner setup key** at `/admin/setup`; never put it in a browser environment variable or send it in chat. Remove it after successful owner handover. The durable database latch and MFA/password requirements remain unchanged.

`bunx vitest run` checks app rules; `bash tests/auth/run-isolated.sh` checks disposable account-security SQL. `bash tests/load/run-isolated.sh` tests disposable traffic only. The older full Auth E2E command refuses hosted backends. Hosted handover, email delivery, DNS/TLS, backup inventory and published behavior remain owner-only checks; no production-writing test or restore is authorized by this document.
