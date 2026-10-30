import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { PublicData } from "./public-data";
import { LIMITS } from "./schemas";

type PublicCache = {
  match(request: Request): Promise<Response | undefined>;
  put(request: Request, response: Response): Promise<void>;
};

/** Only anonymous public DTOs are cached; no session or private rows can enter here. */
export async function readPublicSnapshot(locale: string): Promise<PublicData | null> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;
  const cache = (globalThis as typeof globalThis & { caches?: { default?: PublicCache } }).caches
    ?.default;
  const cacheKey = new Request(`${url}/public-snapshot-v1/${locale}`);
  try {
    const hit = await cache?.match(cacheKey);
    if (hit) return (await hit.json()) as PublicData;
  } catch {
    /* Caching is optional; the database/fallback remains available. */
  }
  const sb = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const { data, error } = await sb
    .rpc("get_public_snapshot", { _locale: locale })
    .abortSignal(AbortSignal.timeout(LIMITS.dataTimeoutMs));
  if (error || !data || typeof data !== "object" || Array.isArray(data)) return null;
  const snapshot = data as unknown as PublicData;
  if (snapshot.source !== "db" || !Array.isArray(snapshot.branches) || !snapshot.staffByBranch)
    return null;
  try {
    await cache?.put(
      cacheKey,
      Response.json(snapshot, { headers: { "Cache-Control": "public, max-age=60" } }),
    );
  } catch {
    /* Cache failure must never blank the shop page. */
  }
  return snapshot;
}
