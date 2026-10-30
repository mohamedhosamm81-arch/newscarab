# New Scarab Jewellery — Phase 6 final certification

Date: 2026-10-30 UTC. Candidate: **1.0.0-rc.1**.

## Verdict: NOT READY — updated 2026-10-30 23:17 UTC

All agent-executable checks now pass, including the previously blocking formatting gate. The owner has since created the real admin account with the private owner key, so one-time setup is consumed and /admin/setup reports "Owner setup is locked." The candidate still cannot be certified ready to publish: every remaining blocker is owner-only — completing the password update and authenticator enrollment, domain, backups page or publication decision, none of which may be performed or simulated here. No publishing was attempted. Phase 4 remains explicitly open.

### Completed checks (agent-side, all passing)

- **Formatting gate — RESOLVED:** full lint exits 0 with 0 errors / 11 existing fast-refresh warnings; only the two exact protected generated paths are exempted from formatting (owner-authorized), with 7 regression tests proving maintained source keeps full enforcement. 79 tests passed at gate resolution.
- **Local test suite — PASS:** **85 tests / 11 files, 0 failures** (rerun 23:00 UTC; 72 original + 7 formatting-boundary + 6 setup-authorization boundary tests).
- **Disposable database suites — PASS:** 16 handover assertions + 206 RLS-matrix assertions (222 total), run against throwaway local clusters only.
- **Isolated load — PASS:** 200 concurrent connections p97.5 38 ms, 300-scan burst p95 244.74 ms, 20-rating burst p95 38.06 ms, zero errors; rate-limit race admits exactly 20.
- **Security posture — PASS within scope:** 0 vulnerabilities in 55 production dependencies; quick database scan clean except two intentional public-read notices; input-size bounding fixed and tested; setup now fails closed without the owner key.
- **Data preservation — PASS:** shop content and traffic records unchanged (0 feedback, 16 scans, 16 rate-limit rows, 3 branches, 22 staff, 2 links, 162 activity) and the seed matches exactly. The only account change is the owner's own admin handover (1 user, 1 admin, 1 access row, setup latch consumed), performed by the owner, not by the agent.
- **Public UI — PASS locally:** language redirects, canonical/hreflang, narrow-screen and Arabic RTL layouts, private-page headers, 404 behavior verified in browser checks.

### Remaining blockers (owner-only — cannot be done or faked by the agent)

1. **Finish the admin handover** — the owner's account is created and one-time setup is consumed and locked, but the password update and authenticator enrollment on a real device are still pending, so admin data access stays blocked by design (T04, S04 follow-up).
2. **Domain, HTTPS and redirect verification** plus published-site headers, sitemap and email return links — requires the owner to publish and configure a domain (O01, O03 — Phase 4, still open).
3. **Backup inventory** — owner must open the Backups page and confirm the newest UTC snapshot (O02 — Phase 4, still open).
4. **Staff notification email** — needs an owner-verified sender domain (O06).
5. **Final acceptance checks** — native-speaker language review, real-phone/keyboard/Lighthouse audit, printed QR scan test, real feedback-to-inbox read-back (P04–P06).
6. **Fresh deployment bundle measurement** — only the platform's actual publish/build artifact can certify size and runtime (B04).

Two moderate development-chain dependency advisories (S02) and 11 non-error fast-refresh warnings remain as low-severity follow-ups; neither blocks publication.

### Formatting-check configuration resolved — 2026-10-30 UTC

The owner explicitly authorized excluding protected generated files from formatting checks only. The previous 478-error blocker is **RESOLVED by configuration**, not by changing generator output. ESLint's `prettier/prettier` rule is disabled only for these exact paths, and the standalone Prettier ignore list names the same paths:

- `src/integrations/supabase/previewAuthStorage.ts`
- `src/integrations/supabase/types.ts`

Neither file was edited or regenerated; SHA-256 checks confirm both unchanged. No directory-wide ignore was added. Semantic ESLint rules and automated TypeScript checks still include these files. Maintained source, including neighboring integration files, retains formatting enforcement. Seven new regression checks inject deliberately malformed formatting and semantic errors into ESLint in memory: maintained formatting errors are reported, protected formatting is exempt, protected `no-debugger` errors are reported, and Prettier's ignore boundary matches the exact paths.

Validation: full `bun run lint` exits **0**, **0 errors / 11 existing fast-refresh warnings**; **79 local tests / 9 files pass** (72 existing plus 7 new boundary tests). This does not mean the protected files conform to Prettier or that warnings are fixed. No manual build/typecheck/full-verify command was run; automated build evidence is checked separately. No hosted calls, account/session creation, setup, migration, email, export, restore or publication occurred. Production records and unused setup were not touched. Unresolved Phase 4 backup/domain/published checks remain open. Rebuild/reinspect any eventual source delivery after these configuration changes; the earlier candidate was point-in-time evidence, not a current deliverable.

### Three-round follow-up

See RELEASE_THREE_ROUNDS.md: final lint and **85 tests** passed three times, **222 disposable SQL assertions** passed three times, and public/locked-setup/sign-in/error pages were checked three times. Owner-key authorization now fails closed before any privileged setup calls; the owner key was later saved through the secure form (value never read or disclosed) and the owner has since created the admin account. Chart raw-HTML style injection was replaced with React text. Automated build is OK at 22:58:32Z. Deep scan started before these edits and cannot certify them; two moderate development advisories and 11 non-error fast-refresh warnings remain. Unresolved Phase 4 and real owner/deployment checks remain open; NOT READY is unchanged.

## 1. Certification matrix

| ID  | Area       | Check                                             | Result                         | Evidence or change                                                                                                                                                                                                                                                                                                                  | Severity if wrong |
| --- | ---------- | ------------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| B01 | Build      | Automated TypeScript/build checks                 | PASS                           | Latest observed automated log: build OK at 22:46:43Z after source/test edits; no manual build/typecheck run                                                                                                                                                                                                                         | High              |
| B02 | Build | Full repository lint | PASS with warnings | Full lint exits 0: 0 errors / 11 existing warnings; only formatting in two exact protected paths exempted with owner approval; generated contents unchanged | Low warnings |
| B03 | Build | Maintained-source lint / exemption boundary | PASS | Full lint includes maintained source; 7 regression tests prove formatting enforcement outside the two exact paths and semantic lint within protected files | High |
| B04 | Build      | Fresh optimized bundle / size comparison          | NOT VERIFIABLE                 | No manual builds permitted here; existing dist dated 22:09 predates Phase 4–6 and contains stale search files. Do not deploy or certify that artifact                                                                                                                                                                               | High              |
| T01 | Tests | Unit/UI and configuration rules | PASS | 85 tests / 11 files, 0 failures (rerun 23:00 UTC); 72 existing plus 7 formatting-boundary and 6 setup-authorization regression checks | High |
| T02 | Tests      | Disposable database handover                      | PASS                           | 16 assertions: first claim concurrency, permanent latch, password/MFA gates, last-admin removal, Auth-boundary assumptions                                                                                                                                                                                                          | Critical          |
| T03 | Tests      | Disposable RLS matrix                             | PASS                           | 206 assertions against migrated local schema: 16 tables have RLS; anonymous/non-admin/password-only read boundaries; insert/update/delete denied; verified admin reads; password-required private reads blocked; audit immutable                                                                                                    | Critical          |
| T04 | Tests | Real hosted admin end-to-end | OPEN | The owner's real admin account now exists and one-time setup is consumed, but the password update and authenticator enrollment are still pending, so a verified MFA session has not been exercised. Sign-in was confirmed to show only the password-change step with no shop data. No hosted test user was minted and no fabricated admin was used | High |
| T05 | Tests      | Coverage percentage                               | NOT VERIFIABLE                 | No coverage instrumentation run; test counts are not a coverage percentage                                                                                                                                                                                                                                                          | Medium            |
| S01 | Security   | Production dependency advisories                  | PASS                           | Current lockfile scan: no known vulnerabilities in 55 production dependencies                                                                                                                                                                                                                                                       | High              |
| S02 | Security   | All dependency advisories                         | OPEN                           | `bun audit`: 2 moderate development-chain advisories, esbuild via development tooling and uuid via autocannon/hyperid. No high/critical reported. Not suppressed or incompatibly overridden                                                                                                                                         | Moderate          |
| S03 | Security   | Quick database scan                               | PASS with notices              | Rerun at 22:45:56Z: two info notices for intentionally public settings/translation reads; no error/warning findings from quick scan. No findings dismissed                                                                                                                                                                          | Info              |
| S04 | Security | Deep code scan | OPEN — critical findings | Completed 22:47:57Z, marked up to date by scanner: two error-level findings describing the same public first-admin claim path (setup handler and role grant). The owner has since consumed setup with the private key and /admin/setup now reports "Owner setup is locked.", so the path is no longer open to others; the scanner has not been rerun to confirm the findings clear. The scan began before request-body edits, which have separate test evidence | Critical |
| S05 | Security   | Hosted policy inventory                           | PASS by inspection             | Read-only SQL confirms all 16 application tables have RLS and admin policies use is_mfa_admin. Live settings contain only five public keys; no unexpected keys. This does not test a hosted signed-in session                                                                                                                       | Critical          |
| S06 | Security   | Input-size protection                             | FIXED                          | Shared byte-bounded reader rejects server-function POST bodies above 16,384 bytes before RPC parsing, including undeclared/chunked bodies. Scan route now bounds 2,048 bytes before reading/parsing, not characters afterward. Four concrete boundary tests pass                                                                    | High              |
| S07 | Security   | Unsafe links / CSV / honey­pot / field validation | PASS within tested scope       | Existing unit tests exercise dangerous schemes, formula neutralization, rating/message/honeypot limits; handler and CSRF middleware inspected. Complete real hosted server-function malformed/unauthorized matrix not run                                                                                                           | High              |
| S08 | Security   | Private credentials in source/browser             | NOT VERIFIABLE globally        | No credential created, read, printed or added. Privileged imports inspected as handler-local; no full historical secret audit or fresh production-bundle secret scan. Working managed .env presence does not prove committed exposure                                                                                               | Critical          |
| S09 | Security   | Raw HTML rendering                                | OPEN literal-spec exception    | One unused shadcn chart style injector uses dangerouslySetInnerHTML for generated CSS. No customer HTML path identified; literal zero-occurrence requirement is not met. Not silently removed or ignored                                                                                                                            | Low / review      |
| D01 | Data       | Exact client content                              | PASS                           | Read-only database comparison: all 22 staff names/emails/phones match fallback in department/sort order; 3 branch names/addresses/emails/statuses and 2 remaining links match English fallback. Removed channel remains removed                                                                                                     | High              |
| D02 | Data       | Production preservation                           | PASS                           | Before and after counts identical; see section 6. Existing scans/activity retained, not purged to make the database look seed-only                                                                                                                                                                                                  | Critical          |
| P01 | Public UI  | Branch page and language redirects                | PASS                           | Playwright: French branch renders; single branch canonical and 14 branch alternates; /luxor and / preserve ?src=qr and resolve to language-prefixed pages                                                                                                                                                                           | Medium            |
| P02 | Public UI  | Narrow-screen layout / Arabic direction           | PASS within scope              | 360×780 German/Russian/Polish/Dutch/Arabic: no horizontal document overflow; Arabic RTL, others LTR. Desktop 1280×1800 screenshot inspected; no page errors                                                                                                                                                                         | Medium            |
| P03 | Public UI  | Metadata/search/errors/private headers            | PASS locally                   | Source inspected for unique leaf titles/descriptions/OG/twitter tags; local data, sitemap and robots 200; 404 no-store/CSP; admin no-store/noindex; recovery invalid-link screen. Published/CDN behavior still open                                                                                                                 | Medium            |
| P04 | Public UI  | Accessibility/Lighthouse/real phones              | OPEN                           | No final full keyboard, contrast, Lighthouse or real-device acceptance audit performed in this phase                                                                                                                                                                                                                                | Medium            |
| P05 | Public UI  | Actual feedback submit → admin inbox              | OPEN                           | No production feedback submitted. Validation/local SQL/load checks cannot substitute for authenticated hosted read-back                                                                                                                                                                                                             | High              |
| P06 | Public UI  | Admin QR download and decode                      | OPEN final authenticated check | URL rules tested and tool source inspected; final owner-session PNG/SVG download, decoding and printed-phone scan not performed                                                                                                                                                                                                     | Medium            |
| O01 | Operations | Domain/HTTPS/www and public origin                | OPEN — Phase 4                 | Fresh domain/status checks: no custom domains and no publication. No invented live domain configured                                                                                                                                                                                                                                | High              |
| O02 | Operations | Backup inventory / restore readiness              | OPEN — Phase 4                 | Owner must verify latest UTC snapshot privately; no backup export or restore performed                                                                                                                                                                                                                                              | High              |
| O03 | Operations | Published headers/auth return links               | OPEN — Phase 4                 | Unpublished; requires final host and real email flow                                                                                                                                                                                                                                                                                | High              |
| O04 | Operations | Source export/ignore rules                        | OPEN — Phase 4                 | Managed ignore-file limitation unchanged; no export or historical secret certificate issued                                                                                                                                                                                                                                         | High              |
| O05 | Operations | Rate-limit cleanup execution                      | NOT VERIFIABLE                 | SQL schedule exists in migration; attempted read-only cron inventory denied by platform. No job changed; schedule existence is not proof of recent successful execution                                                                                                                                                             | Medium            |
| O06 | Operations | Staff notification email                          | OPEN                           | Needs owner-verified sender domain; fallback recipient setting does not enable delivery                                                                                                                                                                                                                                             | Medium            |

## 2. Performance and concurrency

Implemented before this phase: one locale-specific public RPC; optional 60-second edge cache; browser last-good public-only data for 24 hours and background refresh; three-second bundled fallback; delayed session-scoped scan beacon; atomic visitor-key limits; hourly stale-limit cleanup; indexed queries, 50-row admin pages, batched CSV and SQL visit aggregation.

Fresh disposable harness run (same date, no production writes):

| Scenario                |    Requests |                Errors | Latency                                        |
| ----------------------- | ----------: | --------------------: | ---------------------------------------------- |
| Public, 20 connections  |      43,141 |                     0 | p97.5 5 ms                                     |
| Public, 100 connections |      46,803 |                     0 | p97.5 18 ms                                    |
| Public, 200 connections |      40,431 |                     0 | p97.5 38 ms                                    |
| Scan burst              |         300 |                     0 | p95 244.74 ms                                  |
| Rating burst            |          20 |                     0 | p95 38.06 ms                                   |
| Same-key limiter race   | 40 attempts | expected denials only | Exactly 20 admitted; different visitor allowed |

Public p97.5 is a conservative upper bound for p95, not an exact p95. All tested error rates were 0%, below 1%; public latency below 500 ms and feedback below 1 s. This warm-cache local harness bypasses deployed Worker/network/Auth paths. **200 local concurrent connections are demonstrated; a supported hosted visitor count is NOT VERIFIABLE.** First likely pressure is uncached database round trips and scan-write throughput, not the cached page alone.

Limits: 20 ratings/hour and 300 scan events/hour per HMAC-derived IP/user-agent/browser-ID key; shared Wi-Fi is separated where browser storage works. Rotating client IDs can evade limits; storage refusal can merge customers with the same network/user-agent. No comprehensive bot-defense claim.

Current plan database connections, hosting invocation/concurrency quotas, Auth rate limits, storage and bandwidth: **NOT VERIFIABLE** in this pass. Previous documented runtime guidance describes six concurrent outbound connections per invocation, not six database connections for the whole app; plan quotas were not obtained. Do not use the local test database's 250 setting as Cloud capacity. Published load tests: NOT RUN. Follow tests/load/README.md for owner-authorized small read-only steps; all write bursts remain isolated.

## 3. Before and after

| Measure                        | Earlier documented baseline                                          | Current final evidence                                                                                         |
| ------------------------------ | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Unit/UI | 45 initially; 72 before this follow-up | 85 pass, 0 fail (79 at formatting-gate resolution; 6 setup-boundary tests added after) |
| Disposable handover            | 16 Phase 3                                                           | 16 pass, 0 fail                                                                                                |
| Disposable RLS matrix          | No comparable matrix count                                           | 206 pass, 0 fail                                                                                               |
| Total counted assertions/tests | 294 before this follow-up | 307 = 85 + 16 + 206; the 85 local tests rerun at 23:00 UTC; prior isolated evidence retained |
| Full lint | 478 errors / 11 warnings before authorized exemption | 0 errors / 11 warnings; protected formatting only exempted, maintained formatting and semantic checks retained |
| Types/build                    | Prior reported clean                                                 | Latest automated build OK; no independent fresh deployment build certificate                                   |
| Production vulnerabilities     | Prior reported 0 after upgrades                                      | 0 in 55 production dependencies                                                                                |
| All dependency advisories      | Prior reported 1 moderate build-only                                 | 2 moderate, 0 high/critical; not a like-for-like production-only scan                                          |
| Public at 200 connections      | Phase 2 p97.5 52 ms                                                  | 38 ms, local rerun; not a controlled benchmark comparison                                                      |
| Scan/rating burst              | Phase 2 276 / 31 ms p95                                              | 244.74 / 38.06 ms p95                                                                                          |
| Bundle sizes                   | No certified earlier comparison                                      | Existing stale dist: 62 JS chunks, 910,725 bytes raw / 287,978 gzip total; current fresh bundle NOT VERIFIABLE |

No coverage percentage, Lighthouse score, published SLA or cold-start capacity invented. Two new request-limit constants are implementation safety limits, not changes to the owner's traffic/rating rules.

## 4. Open items and required next steps

1. **Formatting gate resolved:** exact-path formatting exemptions authorized by owner; full lint passes. Keep seven boundary regression checks and never widen exclusions to maintained source. Protected generator output itself remains unformatted.
2. **Fresh deployment bundle:** require the platform's actual publish/build artifact and check its size/assets/runtime, not stale dist. Do not publish as a workaround for missing certification.
3. **First-admin scanner follow-up:** owner-key verification now fails closed before privileged calls, with six new isolated/mock tests. Prior findings are addressed in code but not marked scanner-fixed; current deep scan began before the edits. The owner has since consumed setup with the private key, so the first-admin claim path is closed to everyone else; a scanner rerun is still needed to confirm the findings clear.
4. **Real owner account/MFA/email and privileged read-back:** the owner's admin account now exists (setup latch consumed, setup page locked), but the password update and authenticator enrollment are still pending, so private-data reads through a verified MFA session remain untested; no fabricated hosted admin was used.
5. **Phase 4 domain/backup/published-host/source-export checks:** remain open exactly as requested; no configuration changed to mark them complete.
6. **Development advisories:** compatible upstream development-tool updates need review; neither a major uuid override nor a guessed dependency fix was used.
7. **Public write end-to-end and privileged server-function matrix:** requires disposable full Auth infrastructure or later owner approval; SQL claims/models are not real Auth sessions. Setup Auth-user creation/failed-claim cleanup is source-inspected, not fully integrated-tested.
8. **Accessibility/real-phone/QR acceptance and native-language review:** require final owner/design acceptance; local screenshots are limited layout evidence.
9. **Cron evidence and actual plan capacity:** platform denies cron internals and no quota inventory was returned; inspect available operational evidence without changing schedules/data.
10. **Historical secret audit, chart literal-spec exception, private support handover:** remain explicitly unverified/open; no unsupported blanket clean certificate.

## 5. Owner-only checklist

- [x] Create the first real admin at /admin/setup with the owner key — done by the owner; setup is consumed and /admin/setup reports "Owner setup is locked."
- [ ] Complete first-password change and confirm protected pages remain locked before completion — the lock is verified: sign-in currently shows only "Step 1 · Change your password" with no shop data; the update itself is still pending.
- [ ] Enroll authenticator, sign out/in and test the required code on a real device.
- [ ] Invite a second trusted admin and verify their password/MFA flow; keep last-admin protection.
- [ ] Test delivered password reset/invitation links and lost-device continuity privately.
- [ ] Confirm public domain, DNS, HTTPS and redirect behavior; set the verified origin.
- [ ] Check latest UTC backup and inventory; approve any restore drill separately.
- [ ] Verify final published headers, sitemap/canonical/hreflang and email return links.
- [ ] Supply/approve the official logo and review visual authenticity.
- [ ] Supply real emails for Hesham Sharara and Arafa Abdellatef if they should have email buttons; do not invent them.
- [ ] Obtain native-speaker review of all 13 public languages and the Arabic client guide.
- [ ] Test real phones, keyboard navigation, contrast and Lighthouse.
- [ ] Download/decode final QR PNG/SVG and scan a real print before ordering copies.
- [ ] Authorize gradual read-only published load checks only after the host works; write-load tests must stay disposable.
- [ ] Verify the email-sending domain before expecting staff-rating notifications.

## 6. Preservation and credential statement

Read-only baseline and final SQL counts: **1 user, 1 admin, 1 admin_access row, setup latch consumed (the owner's own handover, performed by the owner), 0 feedback, 16 scans, 16 rate-limit rows, 3 branches, 22 staff, 2 links, 162 activity rows**. Shop fields match the seed/fallback, and no hosted test rows/users were added. Existing real operational scans/activity remain; the database is not falsely described as containing only static seed records. No production cleanup was used to erase evidence.

No credential was generated, stored, printed or added during this phase; only UUID fixture rows existed in disposable local clusters, which were destroyed. No private environment values were read. Global/historical credential absence is **NOT VERIFIABLE**, not asserted. No migration, hosted write, account creation, setup submission, email, purge, restore, domain change or publication was performed.

Phase 6's report is delivered with a **NOT READY** verdict; this does not close the outstanding certification gates or any Phase 4 owner checks.

## Database rollback and repair (this turn)

The live backend had been rolled back to the state right after the TikTok removal: only 13 public
tables, three functions, no admin account, no admin settings/access/setup-latch tables, no
authenticator-based policies, no batched public read, no traffic helpers, no new indexes.

Repaired by re-applying migrations 0003-0010 to the live backend in order, plus the 0002 icon rule:

- feedback: English translation and reply-draft columns
- admin settings table with its policy and audit trigger
- authenticator-based admin checks (`is_mfa_admin`), self-only `has_role`, 22 policies rewritten
- atomic first-admin claim with advisory lock, one-time setup latch, admin access + password gate,
  admin invitation and removal rules (service-only removal)
- batched public snapshot, atomic visitor limits, scan recording, visit statistics, seven indexes,
  expired-limit purge with its hourly schedule
- TikTok link removed again and the Instagram/Website icon rule restored

Verified afterwards: 16 tables and 13 functions in the generated types, 22 authenticator policies,
4 of the checked indexes, shop data intact (22 staff, 3 branches, 2 links, 0 ratings, 0 scans),
0 users and 0 admins so one-time setup is open again, lint 0 errors with 11 warnings, 90 tests
passing, build OK, public pages render with no page errors.

## Owner-only blocker now

`ADMIN_SETUP_KEY` is saved but only 8 characters long; the setup gate requires 32 or more, so
`/admin/setup` reports "Owner setup is locked." The owner must lengthen that secret, then create the
account, update the password and enroll the authenticator. Phase 4 domain, HTTPS, backup inventory
and published-site checks remain open.
