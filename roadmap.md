# New Scarab roadmap (brief: uploaded spec)

- [x] Official links: admin fields for Facebook and X; saving a blank URL hides any official link and saving HTTPS shows it automatically. Existing rows preserved; missing platforms are created on save. 105 tests pass, changed-source lint and build pass, browser confirms empty links stay hidden and admin stays gated. Already-applied/superseded entries 0002–0010 were recorded without replaying old SQL; their original source was restored afterward for fresh-database portability. Migration 0011 widens only official link validation.
- [x] Replace inactive device-only email buttons with Gmail/Outlook/device-email choices across staff, developer and branch contacts; no sending or stored-data changes.
- [x] Show Mohamed Hossam Developer as a "Developer" section inside the team area on branch pages (13 languages, mailto), kept out of stored staff records.
- [x] Move the language button to the top of every public page (renders once in the /$lang layout; right in LTR, left in RTL).
- [x] Add Mohamed Hossam Developer as a selectable branch email recipient; opens the visitor's email app, leaves existing staff and rating delivery unchanged.
- [x] Stage 1: design system, Home, Luxor page, 13 languages, RTL, redirects, tests
- [x] Stage 2: Lovable Cloud database with bundled fallback
- [x] Stage 3: Rate-our-service form + scan counting
- [x] Remove TikTok everywhere; hide Lovable badge
- [x] TikTok re-added at the user's request (2026-11-02): https://www.tiktok.com/@new.scarab.jewell shown on the landing page under Instagram and Website, in all 13 languages, with its own note icon; stored link row added and the icon rule widened to allow it. Supersedes the removal above.
- [x] Staff search on Luxor page — removed at the user's request; the team list now shows every member with no search box.
- [x] Luxor address shown as a gold location card (pin icon + "Open in Google Maps") that opens the branch pin (https://maps.app.goo.gl/4kaEdGhQNr9z8p448) in a new tab, in all 13 languages.
- [x] Automatically email each submitted feedback message to newscarab@newscarab-luxor.com (changed 2026-11-13).
- [x] Stage 4: Admin panel (login + authenticator app, setup, staff/branches/links/translations editing, ratings inbox + CSV, visit stats, activity log, QR tool)
- [x] Stage 5: sitemap, security headers, README, final checklist audit
- [ ] Verify admin end-to-end (MFA, edits, activity log) — owner account now created; password update and authenticator enrollment still pending, so admin data access stays blocked by design

## QA/release brief (uploaded)

- [x] Phase 0 baseline
- [x] Phase 2 security fixes: authenticator required in database + server, atomic one-time setup, dependency upgrades
- [ ] Phases 1,3-7 + final report (continue in later turns)

## Release-engineer brief (uploaded, 6 phases)

- [x] Three-round release follow-up: setup fails closed with owner-key authorization before privileged calls; raw HTML chart injection removed; final lint/85 tests pass three times, disposable 222 SQL assertions pass three times, UI checked three times, isolated load passes; protected files unchanged; see RELEASE_THREE_ROUNDS.md
- [x] Release owner-key configuration: secure form confirmed ADMIN_SETUP_KEY saved encrypted; no value read or disclosed
- [x] Database rollback repaired: migrations 0003-0010 re-applied to the live backend (feedback translation/reply columns, admin settings, authenticator-based admin checks, atomic one-time setup latch, admin access + password gate, batched public read, atomic visitor limits, visit stats, indexes, hourly cleanup schedule); TikTok link removed again with its icon rule; types regenerated; shop data intact (22 staff, 3 branches, 2 links); 0 users / 0 admins so one-time setup is open again; lint 0 errors, 90 tests pass, build OK
- [ ] Release account handover: blocked — saved ADMIN_SETUP_KEY is only 8 characters and setup requires 32+, so /admin/setup shows "Owner setup is locked."; owner must lengthen that secret, then create the account, update the password and enroll the authenticator
- [ ] Release dependency notices: two moderate development-chain advisories blocked by parent ranges; compatible bun audit fix fixed zero, no unsafe cross-major override applied
- [x] Phase 1: full re-audit (deep scan complete: unclaimed admin setup still flagged; owner handover remains open)
- [x] Phase 2: concurrency & scalability — batched public read, caching, delayed beacon, atomic visitor limits, scheduled cleanup, indexes/pagination, SQL stats, isolated 200-connection + 300-scan + 20-rating tests passed; tests/load/README.md records results and unverified hosted capacity
- [x] Phase 3 implementation: server-side password-change gate, MFA steps, reset page, reauthenticated invitations/removal, permanent setup latch; 60 unit/UI tests + 16 disposable database assertions pass; production rows and unused setup preserved
- [ ] Phase 3 owner-only verification: password update and authenticator enrollment on the owner's real device, delivered reset/invitation emails, lost-device recovery and published-domain return links — blocked until the owner completes those steps; no custom sender domain configured
- [x] Phase 4 preparation: shared public-origin setting, dynamic sitemap/robots, leaf canonical/OG/hreflang, QR defaults, error/private-page headers, blank .env.example, PRODUCTION.md backup/restore/rollback, 1.0.0-rc.1 CHANGELOG; 68 tests pass, read-only browser checks pass; production rows/setup unchanged
- [x] Phase 4 pre-publication source check: inspected allowlisted candidate excludes private configuration, metadata, dependencies/output; blank template and private-signature checks pass; no Files delivery requested; PHASE4_PREPUBLICATION_CHECKS.md records limits
- [ ] Phase 4 backup evidence: no inventory tool available; owner must open More → Database → Manage → Backups and provide newest UTC timestamp/available snapshots; no export or restore authorized
- [ ] Phase 4 owner-only checks: verified domain + HTTPS/www redirect, latest backup UTC timestamp/inventory, published headers/auth callbacks — blocked by no configured public domain/publication and backup inventory not accessible to agent; managed read-only .gitignore cannot be amended here
- [x] Phase 5: owner README + full English/Arabic CLIENT_GUIDE with screenshot placeholders, source-matched commands/labels, local verify command and credentials policy; 68 tests pass; production counts/setup unchanged; PHASE5_REPORT.md records evidence; Phase 4 open checks remain open
- [x] Phase 6 report delivered and verdict updated: PHASE6_REPORT.md — NOT READY with completed checks vs owner-only blockers separated; 85 unit/UI + 16 handover + 206 isolated RLS assertions pass, formatting gate resolved, isolated load rerun passes, data/setup preserved; Phase 4 remains open
- [x] Phase 6 formatting-check repair: user-authorized exact-path exemptions for two protected files only; full lint 0 errors/11 warnings, 79 local tests pass including 7 boundary checks; protected hashes unchanged; Phase 6 evidence updated
- [ ] Phase 6 certification gates: fresh deployment bundle evidence, owner password update + authenticator enrollment (the deep scan's unclaimed-setup path is now claimed and locked), real owner feedback read-back and acceptance checks — blockers documented in PHASE6_REPORT.md; no production-writing checks authorized
