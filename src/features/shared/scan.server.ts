import { scanSchema } from "./schemas";

export async function writeScan(input: unknown, request: Request) {
  const data = scanSchema.parse(input);
  const secret = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!secret) return;
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0] ??
    "unknown";
  const ua = request.headers.get("user-agent") ?? "";
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${ip}|${ua}|${data.visitorId ?? "legacy"}`),
  );
  const hash = [...new Uint8Array(signature)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin
    .rpc("record_public_scan", {
      _key: hash,
      _path: data.path,
      _source: data.source,
      _language: data.language,
      ...(data.branchSlug ? { _branch_slug: data.branchSlug } : {}),
    })
    .abortSignal(AbortSignal.timeout(3000));
}
