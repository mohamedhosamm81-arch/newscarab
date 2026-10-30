import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import postgres from "postgres";
import { verifyRlsMatrix } from "./rls-matrix";

// No hosted credentials, email addresses, passwords or Auth users are created.
const sql = postgres("postgres://lovable@127.0.0.1:55441/postgres", { max: 8 });
let passed = 0;
const check = (value: unknown, expected: unknown) => {
  assert.deepEqual(value, expected);
  passed++;
};
async function asUser(id: string, aal: string, query: string, args: string[] = []) {
  return sql.begin(async (tx) => {
    await tx`select set_config('request.jwt.claim.sub',${id},true),set_config('request.jwt.claims',${JSON.stringify({ aal })},true)`;
    await tx.unsafe("set local role authenticated");
    return tx.unsafe(query, args);
  });
}
try {
  await sql.unsafe(`create schema auth; create table auth.users(id uuid primary key); create role anon; create role authenticated; create role service_role;
    create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    create function auth.jwt() returns jsonb language sql as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
    create function auth.role() returns text language sql as $$ select current_user::text $$;
    grant usage on schema auth to anon,authenticated,service_role; grant execute on all functions in schema auth to anon,authenticated,service_role;`);
  for (const file of [
    "0000_core_schema.sql",
    "0001_seed_shop_data.sql",
    "0002_remove_tiktok_icon.sql",
    "0003_feedback_english_translation.sql",
    "0004_feedback_reply_drafts.sql",
    "0005_admin_settings_fallback_recipient.sql",
    "0006_require_mfa_for_admin_and_atomic_setup.sql",
    "0008_public_policy_mfa_helper_execute.sql",
    "0009_admin_handover_password_and_membership.sql",
    "0010_admin_removal_requires_server_reauthentication.sql",
  ]) {
    await sql.unsafe(readFileSync(`drizzle/migrations/${file}`, "utf8"));
  }
  const traffic = readFileSync(
    "drizzle/migrations/0007_qr_traffic_batching_and_atomic_limits.sql",
    "utf8",
  ).split("CREATE EXTENSION IF NOT EXISTS pg_cron")[0];
  if (!traffic) throw new Error("missing traffic migration");
  await sql.unsafe(traffic);
  check((await sql`select public.admin_setup_is_open() open`)[0]?.["open"], true);
  const ids = [randomUUID(), randomUUID(), randomUUID(), randomUUID()];
  for (const id of ids) await sql`insert into auth.users(id) values(${id})`;
  const claims = await Promise.all(
    ids.slice(0, 2).map((id) => sql`select public.claim_first_admin(${id}::uuid) ok`),
  );
  check(claims.filter((row) => row[0]?.["ok"] === true).length, 1);
  check((await sql`select public.admin_setup_is_open() open`)[0]?.["open"], false);
  check((await sql`select public.claim_first_admin(${ids[2]}::uuid) ok`)[0]?.["ok"], false);
  const first = (await sql`select user_id from public.user_roles where role='admin'`)[0]?.[
    "user_id"
  ];
  assert.equal(typeof first, "string");
  const adminId = String(first);
  check((await asUser(adminId, "aal2", "select public.is_mfa_admin() ok"))[0]?.["ok"], false);
  // Completed password change is simulated only at the Auth boundary, never hosted.
  await sql`update public.admin_access set must_change_password=false where user_id=${adminId}`;
  check((await asUser(adminId, "aal1", "select public.is_mfa_admin() ok"))[0]?.["ok"], false);
  check((await asUser(adminId, "aal2", "select public.is_mfa_admin() ok"))[0]?.["ok"], true);
  const publicBranch = (await sql`select id from public.branches where slug='luxor'`)[0]?.["id"];
  assert.equal(typeof publicBranch, "string");
  await sql`insert into public.branches(slug,name,is_active) values('rls-hidden','RLS hidden fixture',false)`;
  await sql`insert into public.feedback(branch_id,rating,category,message,language) values(${String(publicBranch)},5,'praise','isolated RLS fixture','en')`;
  await sql`insert into public.scan_events(path,source,language) values('/en','qr','en')`;
  await sql`insert into public.rate_limits(key_hash,action) values(${"a".repeat(64)},'scan')`;
  await sql`insert into public.staff_translations(staff_id,locale,title) select id,'fr','Isolated RLS title' from public.staff limit 1`;
  await sql`insert into public.admin_settings(key,value) values('isolated_rls_fixture','private fixture')`;
  await verifyRlsMatrix(sql, adminId, String(ids[3]));
  check(
    (await asUser(String(ids[2]), "aal2", "select public.is_mfa_admin() ok"))[0]?.["ok"],
    false,
  );
  let denied = false;
  try {
    await asUser(
      adminId,
      "aal2",
      "update public.admin_access set must_change_password=false where user_id=$1",
      [adminId],
    );
  } catch {
    denied = true;
  }
  check(denied, true);
  denied = false;
  try {
    await sql`select public.remove_admin_as(${adminId}::uuid,${adminId}::uuid)`;
  } catch {
    denied = true;
  }
  check(denied, true);
  denied = false;
  try {
    await asUser(adminId, "aal2", "select public.remove_admin($1::uuid)", [adminId]);
  } catch {
    denied = true;
  }
  check(denied, true);
  await sql`select public.grant_additional_admin(${adminId}::uuid,${ids[2]}::uuid)`;
  check(
    (await asUser(String(ids[2]), "aal2", "select public.is_mfa_admin() ok"))[0]?.["ok"],
    false,
  );
  await sql`update public.admin_access set must_change_password=false where user_id=${ids[2]}`;
  // Two simultaneous removals must never leave zero administrators.
  const removals = await Promise.allSettled([
    sql`select public.remove_admin_as(${adminId}::uuid,${ids[2]}::uuid)`,
    sql`select public.remove_admin_as(${ids[2]}::uuid,${adminId}::uuid)`,
  ]);
  check(removals.filter((r) => r.status === "fulfilled").length, 1);
  check(
    Number((await sql`select count(*) n from public.user_roles where role='admin'`)[0]?.["n"]),
    1,
  );
  // Durable setup latch remains closed even if roles are removed by maintenance.
  await sql`delete from public.user_roles where role='admin'`;
  check((await sql`select public.admin_setup_is_open() open`)[0]?.["open"], false);
  check((await sql`select public.claim_first_admin(${ids[3]}::uuid) ok`)[0]?.["ok"], false);
  console.log(`${passed} isolated database handover assertions passed; disposable data only.`);
} finally {
  await sql.end();
}
