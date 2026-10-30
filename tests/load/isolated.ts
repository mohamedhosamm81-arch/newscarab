import http from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import autocannon from "autocannon";
import postgres from "postgres";
import { feedbackSchema, scanSchema } from "../../src/features/shared/schemas";

// No production credentials are read. Only this disposable loopback port is accepted.
const sql = postgres("postgres://lovable@127.0.0.1:55439/postgres", { max: 20 });
const marker = `load-${randomUUID()}`;
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
let cached: unknown;
const results: unknown[] = [];
let server: http.Server | undefined;
async function run() {
  await sql.unsafe(
    "create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql as 'select null::uuid'; create role anon; create role authenticated; create role service_role;",
  );
  await sql.unsafe(readFileSync("drizzle/migrations/0000_core_schema.sql", "utf8"));
  await sql.unsafe(readFileSync("drizzle/migrations/0001_seed_shop_data.sql", "utf8"));
  await sql.unsafe(
    "create function public.is_mfa_admin() returns boolean language sql as 'select false';",
  );
  const migration = readFileSync(
    "drizzle/migrations/0007_qr_traffic_batching_and_atomic_limits.sql",
    "utf8",
  ).split("CREATE EXTENSION IF NOT EXISTS pg_cron")[0];
  if (!migration) throw new Error("missing traffic migration");
  await sql.unsafe(migration);
  const branch = await sql<{ id: string }[]>`select id from public.branches where slug='luxor'`;
  if (!branch[0]) throw new Error("fixture missing");
  const branchId = branch[0].id;
  server = http.createServer(async (req, res) => {
    try {
      if (req.method === "GET" && req.url === "/public") {
        if (!cached)
          cached = (await sql`select public.get_public_snapshot('en') data`)[0]?.["data"];
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(cached));
        return;
      }
      if (req.method !== "POST") {
        res.writeHead(405).end();
        return;
      }
      let body = "";
      for await (const chunk of req) {
        body += String(chunk);
        if (body.length > 4096) {
          res.writeHead(413).end();
          return;
        }
      }
      const input: unknown = JSON.parse(body);
      if (req.url === "/scans") {
        const d = scanSchema.parse(input);
        const row =
          await sql`select public.record_public_scan(${hash(d.visitorId ?? marker)},${d.path},${d.source}::public.scan_source,${d.language},${d.branchSlug ?? null}) ok`;
        res.writeHead(row[0]?.["ok"] ? 204 : 429).end();
        return;
      }
      if (req.url === "/feedback") {
        const d = feedbackSchema.parse(input);
        const row =
          await sql`select public.consume_visitor_limit(${hash(d.visitorId ?? marker)},'feedback',20) ok`;
        if (!row[0]?.["ok"]) {
          res.writeHead(429).end();
          return;
        }
        await sql`insert into public.feedback(branch_id,rating,category,message,language) values(${branchId},${d.rating},${d.category},${d.message},${d.language})`;
        res.writeHead(201).end();
        return;
      }
      res.writeHead(404).end();
    } catch {
      res.writeHead(400).end();
    }
  });
  await new Promise<void>((resolve) => server?.listen(55440, "127.0.0.1", resolve));
  await fetch("http://127.0.0.1:55440/public");
  for (const connections of [20, 100, 200]) {
    const r = await autocannon({ url: "http://127.0.0.1:55440/public", connections, duration: 5 });
    if ((r.errors + r.non2xx) / Math.max(1, r.requests.total) >= 0.01 || r.latency.p97_5 >= 500) {
      throw new Error(`public load target failed at ${connections} connections`);
    }
    results.push({
      scenario: `public-${connections}`,
      requests: r.requests.total,
      errors: r.errors + r.non2xx,
      p95ms: r.latency.p97_5,
      percentile: "p97.5 (conservative upper bound on p95)",
      targetMs: 500,
    });
  }
  for (const [scenario, count] of [
    ["scans", 300],
    ["feedback", 20],
  ] as const) {
    const durations: number[] = [];
    let errors = 0;
    await Promise.all(
      Array.from({ length: count }, async (_, i) => {
        const start = performance.now();
        const body =
          scenario === "scans"
            ? {
                path: `/en/branch/luxor?${marker}-${i}`,
                source: "qr",
                language: "en",
                branchSlug: "luxor",
                visitorId: randomUUID(),
              }
            : {
                branchSlug: "luxor",
                rating: 5,
                category: "praise",
                message: `${marker}-${i}`,
                language: "en",
                visitorId: randomUUID(),
              };
        const r = await fetch(`http://127.0.0.1:55440/${scenario}`, {
          method: "POST",
          body: JSON.stringify(body),
        });
        durations.push(performance.now() - start);
        if (!r.ok) errors++;
      }),
    );
    durations.sort((a, b) => a - b);
    const p95 = durations[Math.ceil(count * 0.95) - 1];
    if (errors / count >= 0.01 || (scenario === "feedback" && (p95 === undefined || p95 >= 1000))) {
      throw new Error(`${scenario} load target failed`);
    }
    results.push({
      scenario,
      requests: count,
      errors,
      p95ms: durations[Math.ceil(count * 0.95) - 1],
      targetMs: scenario === "feedback" ? 1000 : null,
    });
  }
  const sameKey = hash(`${marker}-race`);
  const allowed = await Promise.all(
    Array.from(
      { length: 40 },
      () => sql`select public.consume_visitor_limit(${sameKey},'feedback',20) ok`,
    ),
  );
  const accepted = allowed.filter((r) => r[0]?.["ok"] === true).length;
  if (accepted !== 20) throw new Error(`atomic limiter regression: ${accepted} accepted`);
  const separate =
    await sql`select public.consume_visitor_limit(${hash(`${marker}-other-customer`)},'feedback',20) ok`;
  if (separate[0]?.["ok"] !== true) throw new Error("visitor isolation regression");
  const scanKey = hash(`${marker}-scan-boundary`);
  await sql`insert into public.rate_limits(key_hash,action) select ${scanKey},'scan' from generate_series(1,299)`;
  const scan300 = await sql`select public.consume_visitor_limit(${scanKey},'scan',300) ok`;
  const scan301 = await sql`select public.consume_visitor_limit(${scanKey},'scan',300) ok`;
  if (scan300[0]?.["ok"] !== true || scan301[0]?.["ok"] !== false)
    throw new Error("300/hour scan boundary regression");
  results.push({
    scenario: "atomic-limit",
    concurrent: 40,
    accepted,
    expected: 20,
    otherVisitorAllowed: true,
  });
  console.log(JSON.stringify(results, null, 2));
  writeFileSync(
    "tests/load/results.json",
    JSON.stringify(
      {
        environment: "disposable local PostgreSQL + HTTP harness; not published capacity",
        results,
      },
      null,
      2,
    ),
  );
}
try {
  await run();
} finally {
  if (server) await new Promise<void>((resolve) => server?.close(() => resolve()));
  await sql.end();
}
