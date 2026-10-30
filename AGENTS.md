<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Public pages live under the `/$lang` route; its loader loads only the active locale JSON (src/locales/{code}/common.json) and passes it through I18nProvider, because a global i18n instance would leak language between SSR requests.
- Adding a language = new locale JSON + one entry in src/features/i18n/registry.ts; tests enforce identical key sets.
- Shop data in src/data/seed.ts is the bundled fallback; never alter names/emails/phones (typos like "cashair"/"karm" are intentional).
- Branch email selection combines public contacts with the developer contact in a browser-safe recipient helper and opens mailto links; the developer also appears as its own "Developer" section in the team area, rendered from the same constant — keep both separate from rating submissions and stored staff records to preserve shop data.
- Public data uses the anonymous security-invoker get_public_snapshot RPC, optional locale-keyed edge caching, and browser last-good public-only snapshots; the 3-second bundled fallback keeps the shop available during outages.
- Feedback uses a server function; analytics uses the same-origin /api/public/scans beacon route after validation and service-only atomic SQL limits, so navigation never waits for tracking and public direct writes remain denied.
- Admin lives at /admin (ssr:false); the signed-in browser client uses RLS + is_mfa_admin for data, with a server-side admin_access password-change gate. Bootstrap uses a durable setup latch so removal of accounts never reopens setup; public sign-up is disabled.
- Security headers (CSP etc.) are set in src/server.ts; frame-ancestors allows the Lovable editor for previews.
- Admin end-to-end tests live in e2e/ and run only via `bun run test:e2e` (separate vitest config); they create a temporary admin directly with the service role and a hidden test branch, never via /admin/setup, so the one-time setup is never consumed.
- Admin data access in RLS and server fns uses public.is_mfa_admin() (admin role AND aal2), never has_role alone, so a password-only session sees nothing; first admin is claimed via claim_first_admin() (advisory lock, service role only).
- Admin ratings/activity use bounded server-side pages and visit stats use RLS-protected SQL aggregation, so traffic growth does not enlarge browser downloads.
- Load tests run only against a disposable loopback PostgreSQL database and a separate HTTP harness; production write scenarios and setup calls are forbidden, because test traffic must not alter real data.
- Admin handover tests use disposable loopback PostgreSQL plus mocked Auth/UI boundaries, never hosted test accounts, to preserve production records and unused setup. Password flags clear only after Auth accepts a password update; privileged invitations require MFA and current-password verification, and membership removals serialize in SQL to protect the last admin.
- Public origin comes only from VITE_SITE_URL through site-config; absent configuration keeps metadata relative and search documents request-origin based, avoiding invented production domains. Search documents are served by the Worker from public-only snapshots; leaf routes own canonical/hreflang links so branch pages never inherit home canonicals.
- Security headers use one shared wrapper on successful and failed Worker responses, with no-store/noindex on admin and recovery pages; preserve operational error telemetry rather than suppressing failures during cleanup.
- Incoming server-function POST bodies are byte-bounded before RPC parsing and scan bodies before JSON parsing through the shared request-body helper, so chunked or multibyte input cannot bypass size limits.
- Formatting checks exempt only protected previewAuthStorage.ts and types.ts via exact paths; semantic ESLint/type checks still include them and maintained integration source keeps formatting enforcement, because generator-owned formatting must not require forbidden edits.
- First-admin setup fails closed without a server-only owner setup key and verifies its digest before privileged imports or Auth/SQL calls; the permanent database latch still governs one-time use, because atomicity alone does not establish owner identity.
