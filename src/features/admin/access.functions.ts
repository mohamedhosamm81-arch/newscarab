import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PASSWORD_MIN } from "./access-policy";

const passwordSchema = z.object({
  password: z.string().min(PASSWORD_MIN).max(128),
  currentPassword: z.string().min(1).max(128).optional(),
  recovery: z.boolean().default(false),
});

export const changeAdminPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => passwordSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: role, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError || !role) throw new Error("Forbidden");
    // getUser revalidates the session; updateUser lets Auth enforce recovery/current-password rules.
    const { data: verified, error: verifyError } = await context.supabase.auth.getUser();
    if (verifyError || !verified.user) throw new Error("Unauthorized");
    if (!data.recovery && (!data.currentPassword || data.password === data.currentPassword))
      return { ok: false };
    if (data.recovery) {
      const methods = context.claims.amr;
      const emailProof =
        Array.isArray(methods) &&
        methods.some(
          (entry: unknown) =>
            typeof entry === "object" &&
            entry !== null &&
            "method" in entry &&
            ["otp", "recovery", "invite"].includes(String(entry.method)),
        );
      if (!emailProof) return { ok: false };
    } else if (data.currentPassword) {
      await verifySensitivePassword(verified.user.email, data.currentPassword, context.userId);
    }
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"];
    const header = getRequest().headers.get("authorization");
    if (!key || !url || !header?.startsWith("Bearer ")) throw new Error("Unauthorized");
    // Use the verified bearer directly; Auth remains the authority for recovery exemptions.
    const response = await fetch(`${url}/auth/v1/user`, {
      method: "PUT",
      headers: { apikey: key, Authorization: header, "Content-Type": "application/json" },
      body: JSON.stringify({
        password: data.password,
        ...(!data.recovery ? { current_password: data.currentPassword } : {}),
      }),
    });
    if (!response.ok) return { ok: false };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: clearError } = await supabaseAdmin
      .from("admin_access")
      .update({ must_change_password: false })
      .eq("user_id", context.userId);
    if (clearError) throw new Error("Password changed; sign in again and retry account setup.");
    return { ok: true };
  });

async function verifySensitivePassword(
  email: string | undefined,
  password: string,
  userId: string,
) {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key || !email) throw new Error("Unauthorized");
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || data.user?.id !== userId) throw new Error("Could not verify your current password.");
  await client.auth.signOut({ scope: "local" });
}

export const inviteAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        email: z.string().trim().email().max(120),
        currentPassword: z.string().min(1).max(128),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: allowed, error } = await context.supabase.rpc("is_mfa_admin");
    if (error || !allowed) throw new Error("Forbidden");
    const { data: user } = await context.supabase.auth.getUser();
    await verifySensitivePassword(user.user?.email, data.currentPassword, context.userId);
    const request = getRequest();
    const origin = new URL(request.url).origin;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: invited, error: inviteError } = await supabaseAdmin.auth.admin.inviteUserByEmail(
      data.email,
      { redirectTo: `${origin}/reset-password` },
    );
    if (inviteError || !invited.user) return { ok: false };
    const { data: granted, error: grantError } = await supabaseAdmin.rpc("grant_additional_admin", {
      _actor: context.userId,
      _user_id: invited.user.id,
    });
    if (grantError || !granted) return { ok: false };
    return { ok: true };
  });

export const removeAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({ userId: z.string().uuid(), currentPassword: z.string().min(1).max(128) })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: allowed, error } = await context.supabase.rpc("is_mfa_admin");
    if (error || !allowed) throw new Error("Forbidden");
    const { data: user } = await context.supabase.auth.getUser();
    await verifySensitivePassword(user.user?.email, data.currentPassword, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: removed, error: removeError } = await supabaseAdmin.rpc("remove_admin_as", {
      _actor: context.userId,
      _user_id: data.userId,
    });
    return { ok: !removeError && removed === true };
  });

export const listAdmins = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: allowed, error } = await context.supabase.rpc("is_mfa_admin");
    if (error || !allowed) throw new Error("Forbidden");
    const { data: roles, error: rolesError } = await context.supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");
    if (rolesError) throw new Error("Could not load admins.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return Promise.all(
      (roles ?? []).map(async (role) => {
        const { data } = await supabaseAdmin.auth.admin.getUserById(role.user_id);
        return {
          id: role.user_id,
          email: data.user?.email ?? "Unavailable",
          self: role.user_id === context.userId,
        };
      }),
    );
  });
