# Changelog

## 1.0.0-rc.1 — 2026-10-30

First release candidate; not published or certified ready for production.

- New Scarab QR hub: 13 languages, branch and staff contacts, ratings, translations, QR downloads and private administration.
- Public-only batched reads, cached/fallback shop data and isolated concurrency checks.
- Server-side password-change requirement, verified authenticator access, admin invitations, last-admin protection and permanent first-setup lockout.
- One public-origin setting for canonical/Open Graph/hreflang, generated sitemap/robots and QR defaults; no invented production domain.
- Security headers now cover failed responses; admin/recovery responses are non-cacheable and non-indexable.
- Added configuration example and backup, restore and rollback instructions. Removed obsolete scan function and outdated static search files; retained required operational error diagnostics and all business data.

Open before release: owner-created admin and real email/MFA handover; confirmed production domain and HTTPS; backup inventory evidence; final certification and remaining owner checks. No production data cleanup, restore, setup submission or publishing was performed.