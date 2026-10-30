# Phase 2 traffic tests

## Safely reproduce the isolated run

Requirements: Bun, PostgreSQL binaries (`initdb`, `pg_ctl`) and an unused loopback port 55439.

```sh
bun install
bash tests/load/run-isolated.sh
```

The wrapper starts a **disposable local PostgreSQL cluster**, applies the core schema, bundled seed and traffic migration, then runs an HTTP harness. It reads no production credentials, does not call admin setup, and destroys the entire cluster on exit (including failures). The fixed loopback address and occupied-port refusal prevent accidental production writes. Results overwrite `tests/load/results.json`.

Scenarios: cached public snapshot at 20 → 100 → 200 simultaneous connections, five seconds each; 300 simultaneous scan writes; 20 simultaneous feedback writes; 40 competing requests for one visitor must admit exactly 20 feedback entries, while a different visitor remains allowed.

Targets: <1% errors; public p95 <500 ms; feedback p95 <1 second. Autocannon exposes p97.5, reported as a conservative upper bound on p95, not a fabricated exact percentile. Write bursts calculate p95 directly. This tests actual SQL functions and validation but **not the deployed TanStack/hosting/network path**; the harness's cache simulates a warm shared cache. A deployment benchmark cannot be inferred from these numbers.

## Published-site checks

Start **read-only**, off peak, using `/api/public/data?locale=en`. No scan or feedback requests should target the live site. Example (replace the hostname with your verified published site):

```sh
bunx autocannon -c 5 -d 10 'https://YOUR-VERIFIED-HOST/api/public/data?locale=en'
# Review errors and response times; then increase to 20, 50, 100, 200 gradually.
```

Stop on >1% errors, timeouts, or rising p95. Do not launch the next step while another is running. Write-load checks require a separately provisioned staging project/database; there is deliberately no production write switch or secret bypass in the app.

## Results and capacity

2026-10-30 Phase 6 isolated rerun: zero errors; public p97.5 at 200 connections **38 ms**; 300 scan writes p95 **244.74 ms**; 20 feedback writes p95 **38.06 ms**. Earlier Phase 2 values were 52 / 276 / 31 ms respectively; runs vary and are not a controlled speedup comparison. See `results.json` for current request counts. Local results demonstrate concurrency correctness, **not a promise of 200 simultaneous hosted visitors**. Published-site load test: **NOT RUN** (site not published).

Optimizations: one locale-specific public SQL RPC, optional edge cache for 60 seconds, last-good locale-specific browser snapshot for 24 hours with background refresh, three-second bounded read/fallback, no focus refetch, one delayed beacon per session, one scan transaction, atomic per-visitor limiter, hourly cleanup of limits older than 24 hours, 50-row admin pages, paged full CSV export, SQL totals without the former 10,000-row ceiling. Daily totals use UTC.

Limits: feedback **20/hour**, scans **300/hour**, keyed by HMAC(IP + user-agent + random browser identifier). Shared Wi-Fi customers do not share one limit if local storage is available; blocked storage uses IP + user-agent fallback. These signals reduce accidental blocking but a bot can rotate identifiers, so they are not a comprehensive anti-abuse firewall.

Runtime outbound requests: **6 concurrent connections per invocation**. The new public read uses one and a scan uses one. Edge cache availability is optional and not verified by local Node tests. Current plan-specific database connections, invocation quotas/concurrency, auth limits, storage and bandwidth: **NOT VERIFIABLE from this run**; do not substitute the local cluster's 250 connection setting for Cloud capacity. First likely bottleneck is uncached backend round trips/scan write throughput during a burst; confirm with a staged hosted test and Cloud health metrics before resizing.

Production-data verification before/after: 0 ratings, 16 scans, 16 rate-limit rows, 0 admins — unchanged. No test account was created. The completed security scan still flags the unclaimed first-admin setup; owner account creation is a separate handover task and was not performed here.
