import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { feedbackSchema, isRateLimited, LIMITS, localeSchema, scanSchema } from "./schemas";
import type { PublicData, PublicStaff } from "./public-data";
import type { Department, LinkIcon } from "@/data/seed";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("config");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const asString = (v: unknown): string | null => (typeof v === "string" ? v : null);

export const getPublicData = createServerFn({ method: "GET" })
  .inputValidator((input: { locale: string }) => ({ locale: localeSchema.parse(input.locale) }))
  .handler(async ({ data }): Promise<PublicData | null> => {
    const sb = publicClient();
    const loc = data.locale;
    const [branches, links, settings, settingsTr, staff] = await Promise.all([
      sb
        .from("branches")
        .select(
          "id, slug, name, address, email, coming_soon, sort_order, branch_translations(locale, name, address)",
        )
        .order("sort_order"),
      sb
        .from("links")
        .select("id, label, url, icon, sort_order, link_translations(locale, label)")
        .order("sort_order"),
      sb.from("site_settings").select("key, value"),
      sb.from("site_settings_translations").select("key, locale, value").in("locale", [loc, "en"]),
      sb
        .from("staff")
        .select(
          "id, branch_id, department, name, title, email, phone, sort_order, staff_translations(locale, name, title)",
        )
        .order("sort_order"),
    ]);
    if (branches.error || links.error || settings.error || settingsTr.error || staff.error) {
      console.error("public data read failed");
      return null;
    }
    const setting = (k: string) => asString(settings.data.find((s) => s.key === k)?.value);
    const settingTr = (k: string) =>
      settingsTr.data.find((s) => s.key === k && s.locale === loc)?.value ?? setting(k) ?? "";

    const slugById = new Map(branches.data.map((b) => [b.id, b.slug]));
    const staffByBranch: Record<string, PublicStaff[]> = {};
    for (const s of staff.data) {
      const slug = slugById.get(s.branch_id);
      if (!slug) continue;
      const tr = s.staff_translations.find((t) => t.locale === loc);
      (staffByBranch[slug] ??= []).push({
        id: s.id,
        name: tr?.name ?? s.name,
        department: s.department as Department,
        title: tr?.title ?? null,
        email: s.email,
        phone: s.phone,
      });
    }
    return {
      source: "db",
      subtitle: settingTr("subtitle"),
      companyEmail: setting("company_email") ?? "",
      companyEmailLabel: settingTr("company_email_label"),
      links: links.data.map((l) => {
        const tr = l.link_translations.find((t) => t.locale === loc);
        return {
          id: l.id,
          label: tr?.label ?? l.label,
          url: l.url,
          icon: l.icon as LinkIcon,
          translated: !!tr,
        };
      }),
      branches: branches.data.map((b) => {
        const tr = b.branch_translations.find((t) => t.locale === loc);
        return {
          slug: b.slug,
          name: tr?.name ?? b.name,
          address: tr?.address ?? b.address,
          email: b.email,
          comingSoon: b.coming_soon,
        };
      }),
      staffByBranch,
      enabledLocales: (() => {
        const v = settings.data.find((s) => s.key === "enabled_locales")?.value;
        return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
      })(),
    };
  });

async function visitorKey(): Promise<string> {
  const ip =
    getRequestHeader("cf-connecting-ip") ??
    getRequestHeader("x-forwarded-for")?.split(",")[0] ??
    "unknown";
  const ua = getRequestHeader("user-agent") ?? "";
  const secret = process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? "";
  const k = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(`${ip}|${ua}`));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

type Admin = Awaited<typeof import("@/integrations/supabase/client.server")>["supabaseAdmin"];

/** Records the hit and reports whether the visitor is over the limit. Also purges rows older than 24h. */
async function consumeRateLimit(
  admin: Admin,
  action: "feedback" | "scan",
  limit: number,
): Promise<boolean> {
  const key = await visitorKey();
  const since = new Date(Date.now() - LIMITS.rateWindowMs).toISOString();
  const { count } = await admin
    .from("rate_limits")
    .select("id", { count: "exact", head: true })
    .eq("key_hash", key)
    .eq("action", action)
    .gte("created_at", since);
  if (isRateLimited(count ?? 0, limit)) return true;
  await admin.from("rate_limits").insert({ key_hash: key, action });
  await admin
    .from("rate_limits")
    .delete()
    .lt("created_at", new Date(Date.now() - 24 * 3600 * 1000).toISOString());
  return false;
}

export type SubmitResult =
  { ok: true } | { ok: false; code: "invalid" | "rate_limited" | "server" };

export const submitFeedback = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => input)
  .handler(async ({ data }): Promise<SubmitResult> => {
    const parsed = feedbackSchema.safeParse(data);
    // Honeypot hits get a fake success so bots learn nothing.
    if (!parsed.success) {
      const hp =
        typeof data === "object" &&
        data !== null &&
        "website" in data &&
        (data as { website?: unknown }).website;
      return hp ? { ok: true } : { ok: false, code: "invalid" };
    }
    const f = parsed.data;
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      if (await consumeRateLimit(supabaseAdmin, "feedback", LIMITS.feedbackPerHour))
        return { ok: false, code: "rate_limited" };
      const { data: branch } = await supabaseAdmin
        .from("branches")
        .select("id")
        .eq("slug", f.branchSlug)
        .eq("is_active", true)
        .maybeSingle();
      if (!branch) return { ok: false, code: "invalid" };
      let staffId: string | null = null;
      if (f.staffId) {
        const { data: s } = await supabaseAdmin
          .from("staff")
          .select("id")
          .eq("id", f.staffId)
          .eq("branch_id", branch.id)
          .maybeSingle();
        staffId = s?.id ?? null;
      }
      const { error } = await supabaseAdmin.from("feedback").insert({
        branch_id: branch.id,
        staff_id: staffId,
        rating: f.rating,
        category: f.category,
        message: f.message,
        contact: f.contact || null,
        language: f.language,
      });
      if (error) {
        console.error("feedback insert failed", error.code);
        return { ok: false, code: "server" };
      }
      return { ok: true };
    } catch {
      console.error("feedback handler error");
      return { ok: false, code: "server" };
    }
  });

export const recordScan = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => scanSchema.parse(input))
  .handler(async ({ data }) => {
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      if (await consumeRateLimit(supabaseAdmin, "scan", LIMITS.scansPerHour)) return { ok: false };
      let branchId: string | null = null;
      if (data.branchSlug) {
        const { data: b } = await supabaseAdmin
          .from("branches")
          .select("id")
          .eq("slug", data.branchSlug)
          .maybeSingle();
        branchId = b?.id ?? null;
      }
      await supabaseAdmin.from("scan_events").insert({
        path: data.path,
        source: data.source,
        language: data.language,
        branch_id: branchId,
      });
      return { ok: true };
    } catch {
      return { ok: false };
    }
  });
