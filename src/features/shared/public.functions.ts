import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { replyToIfValid } from "@/features/feedback/recipient";
import { feedbackSchema, LIMITS, localeSchema } from "./schemas";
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
      const wanted = [...new Set([...(f.staffIds ?? []), ...(f.staffId ? [f.staffId] : [])])];
      let staffIds: (string | null)[] = [null];
      if (wanted.length > 0) {
        const { data: rows } = await supabaseAdmin
          .from("staff")
          .select("id")
          .in("id", wanted)
          .eq("branch_id", branch.id);
        const valid = (rows ?? []).map((r) => r.id);
        if (valid.length > 0) staffIds = valid;
      }
      const { data: inserted, error } = await supabaseAdmin
        .from("feedback")
        .insert(
          staffIds.map((staffId) => ({
            branch_id: branch.id,
            staff_id: staffId,
            rating: f.rating,
            category: f.category,
            sender_name: f.name,
            message: f.message,
            contact: f.contact || null,
            language: f.language,
          })),
        )
        .select("id");
      if (error) {
        console.error("feedback insert failed", error.code);
        return { ok: false, code: "server" };
      }
      try {
        let staffNames = "";
        const ids = staffIds.filter((s): s is string => !!s);
        if (ids.length) {
          const { data: st } = await supabaseAdmin.from("staff").select("name").in("id", ids);
          staffNames = (st ?? []).map((r) => r.name).join(", ");
        }
        const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
        const replyTo = replyToIfValid(f.contact);
        await sendTemplateEmail("feedback-notification", "malek.accountant@newscarab-luxor.com", {
          templateData: {
            name: f.name,
            rating: f.rating,
            category: f.category,
            message: f.message,
            contact: f.contact || undefined,
            branch: f.branchSlug,
            staff: staffNames || undefined,
          },
          idempotencyKey: `feedback-notify-${inserted?.[0]?.id ?? crypto.randomUUID()}`,
          ...(replyTo ? { replyTo } : {}),
        });
      } catch (e) {
        console.error("feedback notification email failed", (e as { code?: string })?.code);
      }
      return { ok: true };
    } catch {
      console.error("feedback handler error");
      return { ok: false, code: "server" };
    }
  });
