/**
 * End-to-end admin tests against a disposable local Auth backend only.
 *
 * Isolation rules:
 *  - A temporary admin user is created directly (NOT via /admin/setup), so the one-time setup is never consumed.
 *    It is deleted afterwards; if no real admin exists, /admin/setup is open again once the run ends.
 *  - All content lives on a hidden, inactive test branch tagged with RUN_ID; real staff/branches are never touched.
 *  - Audit log rows are append-only by design, so the run's own entries remain (actor = the deleted test user).
 *
 * Run: bun run test:e2e   (dev server must be running on E2E_APP_URL, default http://localhost:8080)
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, type Browser, type Page } from "playwright";
import { readFile } from "node:fs/promises";
import {
  anonClient,
  env,
  nextTotpWindow,
  RUN_ID,
  serviceClient,
  strongPassword,
  totp,
} from "./helpers";

const admin = serviceClient();
const email = `${RUN_ID}@example.com`;
const password = strongPassword();
let userId = "";
let totpSecret = "";
let branchId = "";
let staffId = "";
let feedbackId = "";
let browser: Browser;
let page: Page;

beforeAll(async () => {
  const { data: u, error: ue } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (ue || !u.user) throw ue ?? new Error("createUser failed");
  userId = u.user.id;
  const { error: re } = await admin.from("user_roles").insert({ user_id: userId, role: "admin" });
  if (re) throw re;
  const { error: accessError } = await admin
    .from("admin_access")
    .insert({ user_id: userId, must_change_password: false });
  if (accessError) throw accessError;

  const { data: b, error: be } = await admin
    .from("branches")
    .insert({
      slug: RUN_ID,
      name: `E2E ${RUN_ID}`,
      is_active: false,
      coming_soon: false,
      sort_order: 999,
    })
    .select("id")
    .single();
  if (be) throw be;
  branchId = b.id;
  const { data: s, error: se } = await admin
    .from("staff")
    .insert({
      branch_id: branchId,
      department: "sales",
      name: "E2E Original Name",
      phone: "01000000000",
      sort_order: 1,
    })
    .select("id")
    .single();
  if (se) throw se;
  staffId = s.id;
  const { data: f, error: fe } = await admin
    .from("feedback")
    .insert({
      branch_id: branchId,
      staff_id: staffId,
      rating: 4,
      category: "praise",
      message: `E2E rating ${RUN_ID}`,
      language: "en",
    })
    .select("id")
    .single();
  if (fe) throw fe;
  feedbackId = f.id;

  // Enrol an authenticator (TOTP) factor exactly like the Security tab does, then verify it.
  const user = anonClient();
  await user.auth.signInWithPassword({ email, password });
  const { data: enr, error: ee } = await user.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: RUN_ID,
  });
  if (ee) throw ee;
  totpSecret = enr.totp.secret;
  const { error: ve } = await user.auth.mfa.challengeAndVerify({
    factorId: enr.id,
    code: totp(totpSecret),
  });
  if (ve) throw ve;
  await user.auth.signOut();

  browser = await chromium.launch({ headless: true });
  page = await (
    await browser.newContext({ viewport: { width: 1280, height: 1800 }, acceptDownloads: true })
  ).newPage();
}, 60_000);

afterAll(async () => {
  await browser?.close();
  if (feedbackId) await admin.from("feedback").delete().eq("id", feedbackId);
  if (staffId) await admin.from("staff").delete().eq("id", staffId);
  if (branchId) await admin.from("branches").delete().eq("id", branchId);
  if (userId) await admin.from("admin_access").delete().eq("user_id", userId);
  if (userId) await admin.auth.admin.deleteUser(userId); // cascades the admin role
}, 30_000);

describe("admin end-to-end", () => {
  it("rejects a wrong password", async () => {
    await page.goto(`${env().appUrl}/admin`);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("wrong-password-123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect
      .poll(() => page.getByRole("alert").textContent())
      .toContain("Invalid email or password");
  }, 30_000);

  it("requires the authenticator code after password sign-in, and rejects a wrong code", async () => {
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.getByLabel("Authenticator code").waitFor({ timeout: 15_000 });
    expect(await page.getByRole("button", { name: "Staff" }).count()).toBe(0);
    await page.getByLabel("Authenticator code").fill("000000");
    await page.getByRole("button", { name: "Verify" }).click();
    await expect.poll(() => page.getByRole("alert").textContent()).toContain("Invalid code");
  }, 30_000);

  it("opens the panel with a valid authenticator code", async () => {
    await nextTotpWindow();
    await page.getByLabel("Authenticator code").fill(totp(totpSecret));
    await page.getByRole("button", { name: "Verify" }).click();
    await page.getByRole("navigation", { name: "Admin sections" }).waitFor({ timeout: 15_000 });
  }, 60_000);

  it("edits a staff member and saves it to the database", async () => {
    await page.getByRole("button", { name: "Staff", exact: true }).click();
    await page.getByLabel("Branch").selectOption(branchId);
    const name = page.locator(`[id="${staffId}-name"]`);
    await name.waitFor();
    await name.fill("E2E Edited Name");
    await page.locator("li", { has: name }).getByRole("button", { name: "Save" }).click();
    await expect
      .poll(
        async () =>
          (await admin.from("staff").select("name").eq("id", staffId).single()).data?.name,
        { timeout: 10_000 },
      )
      .toBe("E2E Edited Name");
  }, 30_000);

  it("rejects an invalid phone number without saving", async () => {
    const phone = page.locator(`[id="${staffId}-phone"]`);
    await phone.fill("12345");
    await page.locator("li", { has: phone }).getByRole("button", { name: "Save" }).click();
    await page.getByText("phone: invalid").waitFor();
    expect((await admin.from("staff").select("phone").eq("id", staffId).single()).data?.phone).toBe(
      "01000000000",
    );
  }, 30_000);

  it("shows the rating in the inbox, updates its status and exports CSV", async () => {
    await page.getByRole("button", { name: "Ratings" }).click();
    await page.getByLabel("Branch").selectOption(branchId);
    const card = page.locator("li", { hasText: `E2E rating ${RUN_ID}` });
    await card.waitFor({ timeout: 10_000 });
    await card.getByRole("button", { name: "resolved" }).click();
    await expect
      .poll(
        async () =>
          (await admin.from("feedback").select("status").eq("id", feedbackId).single()).data
            ?.status,
        { timeout: 10_000 },
      )
      .toBe("resolved");

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Export CSV" }).click(),
    ]);
    expect(download.suggestedFilename()).toBe("ratings.csv");
    const csv = await readFile((await download.path())!, "utf8");
    expect(csv.split(/\r?\n/)[0]).toContain("date,branch,rating,category,message");
    expect(csv).toContain(`E2E rating ${RUN_ID}`);
    expect(csv).toContain("E2E Edited Name");
  }, 40_000);

  it("drafts a reply in the rating's language and keeps it unsent until approved", async () => {
    const card = page.locator("li", { hasText: `E2E rating ${RUN_ID}` });
    await card.getByRole("button", { name: "Draft a reply" }).click();
    const box = card.getByLabel("Reply text");
    await expect
      .poll(async () => (await box.count()) && (await box.inputValue()).length, { timeout: 45_000 })
      .toBeGreaterThan(10);
    expect(
      (await admin.from("feedback").select("reply_status").eq("id", feedbackId).single()).data
        ?.reply_status,
    ).toBe("draft");
    expect(await card.getByRole("button", { name: "Copy" }).count()).toBe(0);
    await box.fill("Thank you for your visit! — New Scarab Jewellery");
    await card.getByRole("button", { name: "Approve" }).click();
    await expect
      .poll(
        async () =>
          (
            await admin
              .from("feedback")
              .select("reply_status, reply_draft")
              .eq("id", feedbackId)
              .single()
          ).data,
        { timeout: 10_000 },
      )
      .toMatchObject({
        reply_status: "approved",
        reply_draft: "Thank you for your visit! — New Scarab Jewellery",
      });
    await card.getByRole("button", { name: "Copy" }).waitFor();
  }, 60_000);

  it("saves a private fallback recipient for ratings", async () => {
    const before =
      (
        await admin
          .from("admin_settings")
          .select("value")
          .eq("key", "rating_fallback_email")
          .maybeSingle()
      ).data?.value ?? null;
    try {
      await page.getByLabel("Fallback recipient for ratings").fill("not-an-email");
      await page
        .locator("div.panel", { has: page.getByLabel("Fallback recipient for ratings") })
        .getByRole("button", { name: "Save" })
        .click();
      await page.getByText("Please enter a valid email address.").waitFor();
      await page.getByLabel("Fallback recipient for ratings").fill(`${RUN_ID}@example.com`);
      await page
        .locator("div.panel", { has: page.getByLabel("Fallback recipient for ratings") })
        .getByRole("button", { name: "Save" })
        .click();
      await expect
        .poll(
          async () =>
            (
              await admin
                .from("admin_settings")
                .select("value")
                .eq("key", "rating_fallback_email")
                .maybeSingle()
            ).data?.value,
          { timeout: 10_000 },
        )
        .toBe(`${RUN_ID}@example.com`);
      expect((await anonClient().from("admin_settings").select("value")).data ?? []).toHaveLength(
        0,
      );
    } finally {
      if (before === null)
        await admin.from("admin_settings").delete().eq("key", "rating_fallback_email");
      else
        await admin.from("admin_settings").upsert({ key: "rating_fallback_email", value: before });
    }
  }, 30_000);

  it("records the edit in the activity log with the admin as actor", async () => {
    const { data } = await admin
      .from("audit_log")
      .select("action, table_name, row_id, changed_fields, actor_id")
      .eq("row_id", staffId)
      .eq("action", "update");
    expect(
      data?.some(
        (r) =>
          r.actor_id === userId && r.table_name === "staff" && r.changed_fields?.includes("name"),
      ),
    ).toBe(true);
    await page.getByRole("button", { name: "Activity" }).click();
    await page.getByRole("table").waitFor({ timeout: 10_000 });
    expect(await page.getByRole("row").filter({ hasText: "staff" }).count()).toBeGreaterThan(0);
  }, 30_000);

  it("cannot be read or changed by the public", async () => {
    const pub = anonClient();
    expect((await pub.from("feedback").select("id").eq("id", feedbackId)).data ?? []).toHaveLength(
      0,
    );
    expect((await pub.from("audit_log").select("id").limit(1)).data ?? []).toHaveLength(0);
    await pub.from("staff").update({ name: "hacked" }).eq("id", staffId);
    expect((await admin.from("staff").select("name").eq("id", staffId).single()).data?.name).toBe(
      "E2E Edited Name",
    );
  });

  it("blocks an admin who signed in with only a password (no authenticator code)", async () => {
    const pw = anonClient();
    await pw.auth.signInWithPassword({ email, password });
    expect((await pw.from("feedback").select("id").eq("id", feedbackId)).data ?? []).toHaveLength(
      0,
    );
    expect((await pw.from("audit_log").select("id").limit(1)).data ?? []).toHaveLength(0);
    expect((await pw.rpc("is_mfa_admin")).data).toBe(false);
    await pw.from("staff").update({ name: "password-only" }).eq("id", staffId);
    expect((await admin.from("staff").select("name").eq("id", staffId).single()).data?.name).toBe(
      "E2E Edited Name",
    );
    await pw.auth.signOut();
  });

  it("refuses a second admin claim once an admin exists", async () => {
    expect((await admin.rpc("claim_first_admin", { _user_id: userId })).data).toBe(false);
    expect(
      (await anonClient().rpc("claim_first_admin", { _user_id: userId })).error,
    ).not.toBeNull();
  });
});
