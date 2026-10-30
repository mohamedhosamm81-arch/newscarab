# Phase 3 — Admin handover

## Implemented and inspected

| Check | Result | Evidence |
| --- | --- | --- |
| First-login password requirement | IMPLEMENTED; hosted flow not verified | `admin_access` defaults to required; `is_mfa_admin` rejects it even with aal2; `/admin` shows only password change |
| Flag clearance | IMPLEMENTED; hosted Auth acceptance not verified | Server verifies user/role, asks Auth to update the password, clears flag only after success |
| MFA after password | PASS in isolated rules/UI checks | Enrollment screen follows password completion; data/RPCs require aal2 |
| Recovery and invitations | IMPLEMENTED; delivery NOT VERIFIABLE | Standard Auth email APIs; public `/reset-password`; current-origin callbacks; missing/expired-link screen |
| Email/domain configuration | INSPECTED | Email sign-in already enabled; preview domain `/**` allowed; no custom sending domain; published app/domain not yet available |
| Multiple admins | IMPLEMENTED; hosted invite acceptance not verified | Verified MFA + current-password check before role grant; invitation password setup then authenticator |
| Removal/last admin | PASS in disposable SQL | Service-only removal after reauthentication; serialized membership changes; simultaneous removal leaves one admin |
| Setup lockout | PASS in disposable SQL | First claim closes durable latch; second/concurrent claims refused; clearing roles cannot reopen latch |
| Production setup | PASS read-only browser check | `/admin/setup` still shows Create admin; never submitted |
| Wrong password | PASS mocked UI | Generic error, no provider details |
| Idle logout/cache | PASS mocked UI | No logout at 1,799,999 ms; logout at 1,800,000 ms; cached private row cleared |
| Code health | PASS | Latest automated build OK; targeted ESLint clean; all 60 unit/UI tests pass |

## Data preservation

Read-only before/after comparison: users 0, admins 0, feedback 0, scans 16, rate limits 16, branches 3, staff 22, links 2, activity rows 162. New password-access and setup-latch tables both contain zero rows. No hosted account, invitation or email was created/sent; no business row was edited. Existing intentional names, addresses, emails and phone numbers were not altered.

The added schema/functions contain no credentials. Tests use in-memory mocked input or UUID-only rows in a destroyed local PostgreSQL cluster. Existing hosted-writing E2E commands now refuse non-loopback backends.

## Tests run

- `bunx vitest run`: 60 passing tests across six files.
- `bash tests/auth/run-isolated.sh`: 16 assertions pass; disposable database destroyed.
- Targeted ESLint over all changed TypeScript/TSX: exit 0.
- Playwright on `/admin`, `/reset-password`, `/admin/setup`: recovery screen, invalid-link screen and unused setup observed; zero page errors. No form submitted to production.
- Existing full Auth E2E: NOT RUN, because no disposable local Auth service is available and hosted writes are forbidden.

## Owner-only checks still open

Without creating an account or sending a real email, authenticated hosted handover cannot be certified. Owner must privately create the first admin, change its password, enroll MFA, test a delivered reset link, invite a second trusted admin, and verify return links after publishing. A reset email does not bypass lost MFA; retain a second trusted admin and use the account-management recovery procedure if a device is lost. No custom sender domain is configured; default Cloud Auth sending applies, but actual delivery/quota were not tested. Never share passwords, recovery links or authenticator codes in chat.

Phase 3 implementation is complete; hosted handover remains unverified. This is not a readiness-to-publish certification.