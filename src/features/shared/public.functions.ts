import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { feedbackSchema, LIMITS, localeSchema, scanSchema } from "./schemas";
import type { PublicData } from "./public-data";

export const getPublicData = createServerFn({ method: "GET" })
  .inputValidator((input: { locale: string }) => ({ locale: localeSchema.parse(input.locale) }))
  .handler(async ({ data }): Promise<PublicData | null> => {
    const { readPublicSnapshot } = await import("./traffic.server");
    return readPublicSnapshot(data.locale);
  });

async function visitorKey(visitorId?: string): Promise<string> {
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
  const sig = await crypto.subtle.sign(
    "HMAC",
    k,
    new TextEncoder().encode(`${ip}|${ua}|${visitorId ?? "legacy"}`),
  );
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

type Admin = Awaited<typeof import("@/integrations/supabase/client.server")>["supabaseAdmin"];

/** The database lock serializes requests for this visitor, not other customers. */
async function consumeRateLimit(admin: Admin, visitorId?: string): Promise<boolean> {
  const { data, error } = await admin.rpc("consume_visitor_limit", {
    _key: await visitorKey(visitorId),
    _action: "feedback",
    _limit: LIMITS.feedbackPerHour,
  });
  if (error) throw new Error("rate limit unavailable");
  return data !== true;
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
      if (await consumeRateLimit(supabaseAdmin, f.visitorId))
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
      const { data: recorded, error } = await supabaseAdmin.rpc("record_public_scan", {
        _key: await visitorKey(data.visitorId),
        _path: data.path,
        _source: data.source,
        _language: data.language,
        ...(data.branchSlug ? { _branch_slug: data.branchSlug } : {}),
      });
      return { ok: !error && recorded === true };
    } catch {
      return { ok: false };
    }
  });
