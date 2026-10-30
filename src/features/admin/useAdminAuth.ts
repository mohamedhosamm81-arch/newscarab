import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { adminAccessStep, IDLE_LOGOUT_MS } from "./access-policy";

export { IDLE_LOGOUT_MS } from "./access-policy";

export type AdminState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "mfa-required" }
  | { status: "forbidden" }
  | { status: "password-required" }
  | { status: "mfa-enrollment" }
  | { status: "admin"; session: Session; mfaEnrolled: boolean };

export function useAdminAuth() {
  const [state, setState] = useState<AdminState>({ status: "loading" });
  const qc = useQueryClient();

  const refresh = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    const { data: sess } = await supabase.auth.getSession();
    if (!userData.user || !sess.session) return setState({ status: "signed-out" });
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userData.user.id,
      _role: "admin",
    });
    const { data: mustChange, error } = await supabase.rpc("admin_password_change_required");
    const step = adminAccessStep(
      isAdmin === true,
      error ? true : mustChange !== false,
      aal?.currentLevel,
      aal?.nextLevel,
    );
    if (step !== "admin") return setState({ status: step });
    setState({ status: "admin", session: sess.session, mfaEnrolled: aal?.nextLevel === "aal2" });
  }, []);

  const signOut = useCallback(async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    setState({ status: "signed-out" });
  }, [qc]);

  useEffect(() => {
    void refresh();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (
        event === "SIGNED_IN" ||
        event === "SIGNED_OUT" ||
        event === "USER_UPDATED" ||
        event === "MFA_CHALLENGE_VERIFIED"
      )
        setTimeout(() => void refresh(), 0);
    });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  // Auto sign-out after 30 minutes without interaction.
  useEffect(() => {
    if (state.status === "signed-out" || state.status === "loading") return;
    let timer = setTimeout(() => void signOut(), IDLE_LOGOUT_MS);
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void signOut(), IDLE_LOGOUT_MS);
    };
    const events = ["pointerdown", "keydown", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [state.status, signOut]);

  return { state, refresh, signOut };
}
