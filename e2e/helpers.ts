import { createHmac, randomBytes } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../src/integrations/supabase/types";

/** RFC 6238 TOTP (SHA-1, 6 digits, 30s) — same as authenticator apps. */
export function totp(base32Secret: string, at = Date.now()): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const ch of base32Secret.replace(/=+$/, "").toUpperCase())
    bits += alphabet.indexOf(ch).toString(2).padStart(5, "0");
  const groups = bits.match(/.{8}/g);
  if (!groups) throw new Error("Invalid TOTP key");
  const key = Buffer.from(groups.map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 1000 / 30)));
  const h = createHmac("sha1", key).update(counter).digest();
  const last = h[h.length - 1];
  if (last === undefined) throw new Error("Invalid TOTP digest");
  const o = last & 0xf;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

/** Waits until a fresh 30-second TOTP window starts so a code is never reused. */
export async function nextTotpWindow() {
  const ms = 30_000 - (Date.now() % 30_000) + 500;
  await new Promise((r) => setTimeout(r, ms));
}

export function env() {
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anon = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !service || !anon)
    throw new Error(
      "E2E needs SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and SUPABASE_PUBLISHABLE_KEY",
    );
  const host = new URL(url).hostname;
  if (!["127.0.0.1", "localhost", "[::1]"].includes(host))
    throw new Error("Admin E2E refuses hosted backends; use a disposable local Auth stack.");
  return { url, service, anon, appUrl: process.env.E2E_APP_URL ?? "http://localhost:8080" };
}

export function serviceClient(): SupabaseClient<Database> {
  const { url, service } = env();
  return createClient<Database>(url, service, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function anonClient(): SupabaseClient<Database> {
  const { url, anon } = env();
  return createClient<Database>(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Unique marker for every row this run creates, so cleanup only touches its own data. */
export const RUN_ID = `e2e-${randomBytes(4).toString("hex")}`;
export const strongPassword = () => `E2e!${randomBytes(12).toString("base64url")}`;
