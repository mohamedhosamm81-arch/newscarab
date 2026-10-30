# Safe admin handover checks

Run `bash tests/auth/run-isolated.sh` with local PostgreSQL binaries installed, then `bunx vitest run`.

The wrapper creates a fresh cluster on loopback port 55441, refuses an occupied port, applies the real schema/security migrations, and destroys the cluster on exit. It reads no production credentials, sends no email, generates no admin credentials, and never calls the real setup page.

Database coverage: initially open setup; concurrent claim admits exactly one; second claim denied; durable setup latch; password-required blocks even aal2; completed password still requires aal2; non-admin denial; browser cannot clear password flag; browser cannot call removal directly; last-admin protection; concurrent removals retain one admin; invitations require password completion.

Phase 6 also runs `rls-matrix.ts`: all 16 application tables have RLS; anonymous, non-admin and password-only sessions read public fixture data but no private rows, and cannot insert/update/delete content. Verified MFA admins read private fixtures; password-change-required MFA admins cannot. Hidden branches and role/access/setup tables remain protected, and audit changes are rejected. Claims and Auth users are modeled locally as UUID-only rows: this is not a hosted-session test.

UI coverage uses mocked Auth: generic wrong-password error; current-origin reset callback; non-enumerating reset response; advancement only after accepted password change; exact 30-minute idle logout and private-cache clearance.

Limitations: PostgreSQL tests model JWT claims and the Auth boundary, not a hosted Auth service. Real reset/invitation delivery, single-use token behavior, MFA recovery, and published redirects remain owner-only checks. Never mint or create hosted test accounts to verify these: production setup must remain unused.

The older `bun run test:e2e` suite now refuses any non-loopback backend. It needs a disposable local Auth service with the complete migrations applied; it is not a production test command.
