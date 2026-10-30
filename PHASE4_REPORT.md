# Phase 4 — Production preparation

## Completed

- Release candidate version `1.0.0-rc.1` and first CHANGELOG entry; not published.
- Blank `.env.example` for every referenced deployment/local-test name; no credentials copied.
- One optional `VITE_SITE_URL` setting controls metadata, search documents and QR defaults. It is deliberately unset until the owner confirms a domain; relative/request-origin URLs replace the unrelated hardcoded company-domain defaults without changing the company's official link or email.
- Branch leaf pages now own branch canonical/hreflang/Open Graph URLs, rather than inheriting the home canonical. Existing content routes retain their unique titles/descriptions and sharing metadata.
- Dynamic sitemap includes public active, non-coming-soon branches and enabled languages from a public-only read with bundled fallback. It replaces the stale static sitemap, including its nonexistent `/branch/luxor` x-default. Robots excludes admin and password-recovery pages.
- Shared headers cover successes, catastrophic failures and private pages; errors/private pages are no-store, admin/recovery are noindex. CSP/editor allowances preserved.
- Removed unused legacy scan server function and duplicate render-time error logging. Required operational error diagnostics, seed data, setup, migrations and activity records remain intact. Source scan found no console.log/debug, TODO, FIXME or debugger markers.
- PRODUCTION.md documents domain/HTTPS/www, configuration, limitations, daily snapshot/export facts, dangerous restore effects, manual 365-day rating purge, and code/database rollback distinctions. No purge, export, restore, setup submission or publish was performed.

## Evidence

| Check | Result | Evidence |
| --- | --- | --- |
| Unit/UI tests | PASS | 68 tests, seven files; eight new configuration/security tests |
| Automated build | PASS | Latest observed build log: build OK |
| Changed-source lint | PASS with one existing-style warning | Zero errors; QR helper re-export fast-refresh warning |
| Branch metadata | PASS | Read-only Playwright: exactly one `/fr/branch/luxor` canonical and OG URL; all 14 alternate links point to that branch |
| Search responses | PASS | `/robots.txt` 200 with request-origin sitemap; `/sitemap.xml` 200, 26 entries, XML content and cache/CSP/nosniff headers |
| Error response | PASS | Nonexistent URL returns 404, no-store and CSP; page errors zero |
| Catastrophic error/private headers | PASS in unit tests | 500/private-page wrappers assert no-store, nosniff, CSP and noindex |
| Admin setup | PASS, read-only | Create admin screen remains available; no submission |
| Production data preservation | PASS, count comparison | Users/admins/access/setup-latch 0; feedback 0; scans/rate limits 16; branches 3; staff 22; links 2; activity 162, unchanged before/after. Browser analytics intercepted locally so verification adds no visits |
| Full repository historical secret audit | NOT VERIFIABLE | No private value read, printed or added; working `.env` presence does not prove it is committed |
| Source-handover exclusions | PASS for inspected local candidate | Pre-publication follow-up stages an explicit source allowlist with blank `.env.example`, excluding private configuration, repository/platform metadata, dependencies and output; see PHASE4_PREPUBLICATION_CHECKS.md. Raw exports/history are not certified; managed `.gitignore` remains unchanged |
| Public domain/HTTPS/www | OPEN | No domain configured or publishing requested; no invented domain set |
| Backup inventory/restore drill | NOT VERIFIABLE | No tool reads inventory; owner must inspect latest UTC snapshot in Cloud Backups; no restore attempted |
| Published headers/auth links | NOT VERIFIABLE | App not published; hosting/TLS/CDN checks require final host |

## Remaining boundary

Phase 4 preparation is complete. The 2026-10-30 pre-publication follow-up verifies source-candidate exclusions only. Owner-only domain, backup evidence and published checks remain open; Phase 3 hosted email/MFA handover remains unverified. Later Phase 5/6 reports record their own outcomes; the Phase 6 NOT READY verdict remains unchanged. Do not treat this release candidate as ready-to-publish certification.