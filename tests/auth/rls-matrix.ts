import assert from "node:assert/strict";
import type postgres from "postgres";

// Only the disposable cluster owned by run-isolated.sh is passed here.
export async function verifyRlsMatrix(
  sql: ReturnType<typeof postgres>,
  adminId: string,
  nonAdminId: string,
) {
  let passed = 0;
  const check = (actual: unknown, expected: unknown) => {
    assert.deepEqual(actual, expected);
    passed++;
  };
  const publicTables = [
    "branches",
    "staff",
    "links",
    "site_settings",
    "branch_translations",
    "staff_translations",
    "link_translations",
    "site_settings_translations",
  ];
  const privateTables = ["feedback", "scan_events", "rate_limits", "audit_log", "admin_settings"];
  const allTables = [
    ...publicTables,
    ...privateTables,
    "user_roles",
    "admin_access",
    "admin_setup_state",
  ];
  const run = async (role: string, id: string, aal: string, query: string) =>
    sql.begin(async (tx) => {
      await tx`select set_config('request.jwt.claim.sub',${id},true),set_config('request.jwt.claims',${JSON.stringify({ aal })},true)`;
      await tx.unsafe(`set local role ${role}`);
      return tx.unsafe(query);
    });
  const rows = (result: unknown[]) => result.length;
  for (const table of allTables) {
    check(
      (
        await sql`select relrowsecurity from pg_class where oid=${`public.${table}`}::regclass`
      )[0]?.["relrowsecurity"],
      true,
    );
  }
  for (const [role, id, aal] of [
    ["anon", "", "aal1"],
    ["authenticated", nonAdminId, "aal2"],
    ["authenticated", adminId, "aal1"],
  ]) {
    if (!role || id === undefined || !aal) throw new Error("missing test role");
    for (const table of publicTables) {
      check(rows(await run(role, id, aal, `select * from public.${table}`)) > 0, true);
    }
    for (const table of privateTables) {
      let count = 0;
      try {
        count = rows(await run(role, id, aal, `select * from public.${table}`));
      } catch (error) {
        if ((error as { code?: string }).code !== "42501") throw error;
      }
      check(count, 0);
    }
    for (const table of [...publicTables, ...privateTables]) {
      const fixture = (
        await sql.unsafe(`select to_jsonb(t) as fixture from public.${table} t limit 1`)
      )[0]?.["fixture"];
      assert(fixture, `missing insert fixture for ${table}`);
      const fixtureJson = JSON.stringify(fixture).replaceAll("'", "''");
      let inserted = false;
      try {
        await run(
          role,
          id,
          aal,
          `insert into public.${table} overriding system value select * from jsonb_populate_record(null::public.${table}, '${fixtureJson}'::jsonb) returning *`,
        );
        inserted = true;
      } catch (error) {
        if ((error as { code?: string }).code !== "42501") throw error;
      }
      check(inserted, false);
      for (const operation of ["update", "delete"]) {
        const query =
          operation === "delete"
            ? `delete from public.${table} returning *`
            : `update public.${table} set ${table.startsWith("site_settings") || table === "admin_settings" ? "key=key" : table === "rate_limits" || table === "audit_log" ? "created_at=created_at" : "id=id"} returning *`;
        let changed = 0;
        try {
          changed = rows(await run(role, id, aal, query));
        } catch (error) {
          if ((error as { code?: string }).code !== "42501") throw error;
        }
        check(changed, 0);
      }
    }
    // Even empty UPDATE/DELETE statements check the table/role authorization.
    // Verify INSERT privilege is absent for anon and RLS rejects non-admin rows.
    let denied = false;
    try {
      await run(
        role,
        id,
        aal,
        "insert into public.branches(slug,name) values('rls-forbidden-write','RLS forbidden write')",
      );
    } catch (error) {
      if ((error as { code?: string }).code !== "42501") throw error;
      denied = true;
    }
    check(denied, true);
    const visible = await run(
      role,
      id,
      aal,
      "select slug from public.branches where not is_active",
    );
    check(visible.length, 0);
  }
  for (const table of [...publicTables, ...privateTables, "user_roles", "admin_access"]) {
    check(
      rows(await run("authenticated", adminId, "aal2", `select * from public.${table}`)) > 0,
      true,
    );
  }
  await sql`update public.admin_access set must_change_password=true where user_id=${adminId}`;
  for (const table of privateTables) {
    check(rows(await run("authenticated", adminId, "aal2", `select * from public.${table}`)), 0);
  }
  await sql`update public.admin_access set must_change_password=false where user_id=${adminId}`;
  for (const [role, id] of [
    ["anon", ""],
    ["authenticated", nonAdminId],
  ]) {
    if (!role || id === undefined) throw new Error("missing role");
    for (const table of ["user_roles", "admin_access", "admin_setup_state"]) {
      let count = 0;
      try {
        count = rows(await run(role, id, "aal2", `select * from public.${table}`));
      } catch (error) {
        if ((error as { code?: string }).code !== "42501") throw error;
      }
      check(count, 0);
    }
  }
  // Audit immutability also applies to maintenance connections.
  for (const command of [
    "update public.audit_log set action='delete'",
    "delete from public.audit_log",
  ]) {
    let rejected = false;
    try {
      await sql.unsafe(command);
    } catch (error) {
      if (!(error instanceof Error) || !error.message.includes("append-only")) throw error;
      rejected = true;
    }
    check(rejected, true);
  }
  console.log(`${passed} isolated RLS matrix assertions passed.`);
  return passed;
}
