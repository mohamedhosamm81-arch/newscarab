# Three-round release review — 2026-10-30 UTC

## Verdict: NOT YET CERTIFIED READY TO PUBLISH

No publication was attempted. Repeated local checks pass, but owner handover, backup evidence, domain/published-host validation and final deployment artifact remain incomplete. Repetition is regression evidence, not a guarantee of zero defects.

After the three-round checks, the secure form confirmed `ADMIN_SETUP_KEY` saved encrypted. Its value was never shown or inspected. Earlier locked-setup screenshots describe the pre-configuration state. Private key configuration is complete, and the owner has since created the admin account and consumed setup; the password update and authenticator enrollment remain open.

## Fixes

- First-admin creation now verifies a server-only owner setup key before privileged imports, Auth creation or database calls. Missing/short configuration fails closed. Digest comparison uses Web Crypto; no key is returned, stored in browser storage or logged. Existing permanent latch, password-change gate, MFA and role policies are unchanged. Six new tests cover exact-match authorization, malformed keys and zero privileged calls on rejection. The hosted key was later configured through the secure form, and the owner has since consumed setup; the account's password update and authenticator enrollment remain pending.
- Setup submission catches failures, prevents duplicate submissions while pending, clears sensitive fields after success, and uses the shared Button.
- Replaced the unused chart helper's raw HTML style injection with React text content, preserving chart support. No raw HTML rendering occurrences remain in source.
- Corrected an indexed-array TypeScript error detected by the automated checks; newest observed automated result is **build OK at 22:58:32Z**.
- Updated owner setup guidance in README, PRODUCTION and both client-guide languages. Protected generated files remain byte-identical; exact formatting exemptions unchanged.

## Repeated evidence

| Check | Round 1 | Round 2 | Round 3 |
| --- | --- | --- | --- |
| Final full lint | PASS: 0 errors, 11 warnings | PASS: 0 errors, 11 warnings | PASS: 0 errors, 11 warnings |
| Final local tests | 85/85 | 85/85 | 85/85 |
| Disposable SQL handover + RLS | 16 + 206 pass | 16 + 206 pass | 16 + 206 pass |
| Read-only branch/metadata/locked setup/sign-in/404 | PASS | PASS | PASS |

The final lint/test sequence ran three times after the last source correction. SQL checks use separately created and destroyed loopback databases; no hosted accounts or writes. Browser scan tracking was intercepted so visits were not recorded. Desktop and Arabic 394×654 screenshots were inspected; mobile had no horizontal overflow and all browser rounds had zero page errors. The successful first-admin/Auth/MFA flow is intentionally NOT tested against production.

Isolated warm-cache load rerun: 200 concurrent public connections p97.5 38 ms, 300 scans p95 244 ms, 20 ratings p95 29 ms, zero errors; same-key race admitted exactly 20/40 attempts. This is not hosted capacity or an SLA.

## Security/dependencies

Quick scan completed with two informational notices about intentionally public site-settings translations; no findings suppressed. A deep scan was started before edits and is still pending at this report's writing; it cannot validate the new owner-key changes. Prior first-admin findings are addressed in code with tests, but not scanner-certified fixed.

`bun audit` retains two moderate development-chain advisories: esbuild via an older development tooling branch, uuid via autocannon/hyperid. Compatible `bun audit fix` fixed zero because parent ranges block updates. No unverified cross-major override was used. Eleven fast-refresh export warnings remain non-error development warnings; rules stay enabled. No newly obtained production-dependency scan certificate is claimed here.

## Owner-only / unavailable evidence remains open

- Owner setup key configured and the owner's real admin account created; password/MFA and email handover remain open. No first account was created by tests.
- Actual backup inventory/newest UTC timestamp requires **More → Database → Manage → Backups**; no export/restore attempted.
- Domain/HTTPS/redirects, final origin, published headers/search/Auth returns; no publishing authorization inferred.
- Fresh optimized deployment artifact, final authenticated feedback/QR read-back, real devices/accessibility/native-language acceptance.
- Development dependency advisory resolution requires compatible upstream replacements or separately scoped tooling replacement; unresolved notices are not called fixed.

No hosted mutation, migration, account/session mint, setup claim, email, purge, export, restore, domain change or publish occurred. Production records were not touched. The earlier source handover candidate needs rebuilding/reinspection if later delivered. Phase 4 unresolved checks stay open; Phase 6's NOT READY verdict remains.