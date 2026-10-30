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
- Public data uses the anonymous security-invoker get_public_snapshot RPC, optional locale-keyed edge caching, and browser last-good public-only snapshots; the 3-second bundled fallback keeps the shop available during outages.
- Feedback uses a server function; analytics uses the same-origin /api/public/scans beacon route after validation and service-only atomic SQL limits, so navigation never waits for tracking and public direct writes remain denied.
- Admin lives at /admin (ssr:false); it talks to the database with the signed-in browser client so RLS + has_role is the only gate. Admin creation goes through the bootstrapAdmin server fn, which refuses once any admin exists; public sign-up is disabled.
- Security headers (CSP etc.) are set in src/server.ts; frame-ancestors allows the Lovable editor for previews.
- Admin end-to-end tests live in e2e/ and run only via `bun run test:e2e` (separate vitest config); they create a temporary admin directly with the service role and a hidden test branch, never via /admin/setup, so the one-time setup is never consumed.
- Admin data access in RLS and server fns uses public.is_mfa_admin() (admin role AND aal2), never has_role alone, so a password-only session sees nothing; first admin is claimed via claim_first_admin() (advisory lock, service role only).
- Admin ratings/activity use bounded server-side pages and visit stats use RLS-protected SQL aggregation, so traffic growth does not enlarge browser downloads.
- Load tests run only against a disposable loopback PostgreSQL database and a separate HTTP harness; production write scenarios and setup calls are forbidden, because test traffic must not alter real data.
