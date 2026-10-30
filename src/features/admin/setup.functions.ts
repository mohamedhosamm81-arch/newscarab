import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { PASSWORD_MIN } from "./access-policy";
export { PASSWORD_MIN } from "./access-policy";

export const bootstrapSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(PASSWORD_MIN).max(128),
  setupKey: z.string().min(32).max(256),
});

async function adminExists(): Promise<boolean> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("admin_setup_is_open");
  if (error) throw new Error("Setup status unavailable");
  return data !== true;
}

export const getSetupStatus = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const configured = process.env["ADMIN_SETUP_KEY"];
    if (!configured || configured.length < 32) return { open: false, locked: true };
    return { open: !(await adminExists()), locked: false };
  } catch {
    return { open: false, locked: true };
  }
});

export type BootstrapResult =
  | { ok: true }
  | { ok: false; code: "closed" | "invalid" | "server" | "unauthorized" };

/** One-time admin creation: permanently refuses once any admin exists (checked server-side). */
export const bootstrapAdmin = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => input)
  .handler(async ({ data }): Promise<BootstrapResult> => {
    const parsed = bootstrapSchema.safeParse(data);
    if (!parsed.success) return { ok: false, code: "invalid" };
    try {
      const { authorizeSetupKey } = await import("./setup-authorization");
      if (!(await authorizeSetupKey(parsed.data.setupKey, process.env["ADMIN_SETUP_KEY"])))
        return { ok: false, code: "unauthorized" };
      if (await adminExists()) return { ok: false, code: "closed" };
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
        email: parsed.data.email,
        password: parsed.data.password,
        email_confirm: true,
      });
      if (error || !created.user) return { ok: false, code: "invalid" };
      // Atomic claim: a database lock guarantees only the first request ever becomes admin.
      const { data: claimed, error: claimErr } = await supabaseAdmin.rpc("claim_first_admin", {
        _user_id: created.user.id,
      });
      if (claimErr || !claimed) {
        await supabaseAdmin.auth.admin.deleteUser(created.user.id);
        return { ok: false, code: claimErr ? "server" : "closed" };
      }
      return { ok: true };
    } catch {
      console.error("bootstrap failed");
      return { ok: false, code: "server" };
    }
  });
