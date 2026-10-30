# New Scarab roadmap (brief: uploaded spec)
- [x] Add Mohamed Hossam Developer as a selectable branch email recipient; opens the visitor's email app, leaves existing staff and rating delivery unchanged.
- [x] Stage 1: design system, Home, Luxor page, 13 languages, RTL, redirects, tests
- [x] Stage 2: Lovable Cloud database with bundled fallback
- [x] Stage 3: Rate-our-service form + scan counting
- [x] Remove TikTok everywhere; hide Lovable badge
- [x] Staff search on Luxor page
- [ ] Email to staff member chosen in rating form (fallback recipient setting ready in Ratings tab) — blocked: needs a verified email domain owned by the user
- [x] Stage 4: Admin panel (login + authenticator app, setup, staff/branches/links/translations editing, ratings inbox + CSV, visit stats, activity log, QR tool)
- [x] Stage 5: sitemap, security headers, README, final checklist audit
- [ ] Verify admin end-to-end (MFA, edits, activity log) — waits on the owner creating the admin account at /admin/setup

## QA/release brief (uploaded)
- [x] Phase 0 baseline
- [x] Phase 2 security fixes: authenticator required in database + server, atomic one-time setup, dependency upgrades
- [ ] Phases 1,3-7 + final report (continue in later turns)

## Release-engineer brief (uploaded, 6 phases)
- [x] Three-round release follow-up: setup fails closed with owner-key authorization before privileged calls; raw HTML chart injection removed; final lint/85 tests pass three times, disposable 222 SQL assertions pass three times, UI checked three times, isolated load passes; protected files unchanged; see RELEASE_THREE_ROUNDS.md
- [x] Release owner-key configuration: secure form confirmed ADMIN_SETUP_KEY saved encrypted; no value read or disclosed
- [ ] Release account handover: owner creates account and completes password/MFA when ready; setup remains unused, successful valid-key flow unverified
- [ ] Release dependency notices: two moderate development-chain advisories blocked by parent ranges; compatible bun audit fix fixed zero, no unsafe cross-major override applied
- [x] Phase 1: full re-audit (deep scan complete: unclaimed admin setup still flagged; owner handover remains open)
- [x] Phase 2: concurrency & scalability — batched public read, caching, delayed beacon, atomic visitor limits, scheduled cleanup, indexes/pagination, SQL stats, isolated 200-connection + 300-scan + 20-rating tests passed; tests/load/README.md records results and unverified hosted capacity
- [x] Phase 3 implementation: server-side password-change gate, MFA steps, reset page, reauthenticated invitations/removal, permanent setup latch; 60 unit/UI tests + 16 disposable database assertions pass; production rows and unused setup preserved
- [ ] Phase 3 owner-only verification: real first-login/password/MFA, delivered reset/invitation emails, lost-device recovery and published-domain return links — blocked by owner account remaining intentionally uncreated; no custom sender domain configured
- [x] Phase 4 preparation: shared public-origin setting, dynamic sitemap/robots, leaf canonical/OG/hreflang, QR defaults, error/private-page headers, blank .env.example, PRODUCTION.md backup/restore/rollback, 1.0.0-rc.1 CHANGELOG; 68 tests pass, read-only browser checks pass; production rows/setup unchanged
- [x] Phase 4 pre-publication source check: inspected allowlisted candidate excludes private configuration, metadata, dependencies/output; blank template and private-signature checks pass; no Files delivery requested; PHASE4_PREPUBLICATION_CHECKS.md records limits
- [ ] Phase 4 backup evidence: no inventory tool available; owner must open More → Database → Manage → Backups and provide newest UTC timestamp/available snapshots; no export or restore authorized
- [ ] Phase 4 owner-only checks: verified domain + HTTPS/www redirect, latest backup UTC timestamp/inventory, published headers/auth callbacks — blocked by no configured public domain/publication and backup inventory not accessible to agent; managed read-only .gitignore cannot be amended here
- [x] Phase 5: owner README + full English/Arabic CLIENT_GUIDE with screenshot placeholders, source-matched commands/labels, local verify command and credentials policy; 68 tests pass; production counts/setup unchanged; PHASE5_REPORT.md records evidence; Phase 4 open checks remain open
- [x] Phase 6 report delivered and verdict updated: PHASE6_REPORT.md — NOT READY with completed checks vs owner-only blockers separated; 85 unit/UI + 16 handover + 206 isolated RLS assertions pass, formatting gate resolved, isolated load rerun passes, data/setup preserved; Phase 4 remains open
- [x] Phase 6 formatting-check repair: user-authorized exact-path exemptions for two protected files only; full lint 0 errors/11 warnings, 79 local tests pass including 7 boundary checks; protected hashes unchanged; Phase 6 evidence updated
- [ ] Phase 6 certification gates: fresh deployment bundle evidence, completed deep scan's critical unclaimed-setup findings, real owner Auth/feedback read-back and acceptance checks — blockers documented in PHASE6_REPORT.md; no production-writing checks authorized
