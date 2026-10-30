import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FALLBACK_RECIPIENT_KEY, isValidEmail } from "@/features/feedback/recipient";
import { db, useAdminMutation } from "../api";

const KEYS = [["admin", "settings", FALLBACK_RECIPIENT_KEY]];

/** Admin-only setting: where rating notifications go when no team member (or no team member email) applies. */
export function FallbackRecipient() {
  const { data } = useQuery({
    queryKey: KEYS[0]!,
    queryFn: async () => {
      const { data, error } = await db
        .from("admin_settings")
        .select("value")
        .eq("key", FALLBACK_RECIPIENT_KEY)
        .maybeSingle();
      if (error) throw error;
      return data?.value ?? "";
    },
  });
  const [email, setEmail] = useState("");
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    if (data !== undefined) setEmail(data);
  }, [data]);

  const save = useAdminMutation(
    async () => {
      const v = email.trim();
      if (!v) return db.from("admin_settings").delete().eq("key", FALLBACK_RECIPIENT_KEY);
      if (!isValidEmail(v) || v.length > 120) {
        setErr("Please enter a valid email address.");
        return { error: { message: "invalid" } };
      }
      setErr(null);
      return db
        .from("admin_settings")
        .upsert({ key: FALLBACK_RECIPIENT_KEY, value: v, updated_at: new Date().toISOString() });
    },
    KEYS,
    "Fallback recipient saved",
  );

  return (
    <div className="panel">
      <label className="label-gold" htmlFor="fallback-email">
        Fallback recipient for ratings
      </label>
      <p className="mb-2 text-xs text-muted-foreground">
        Used when the customer picked no team member, or the team member has no email address. Kept
        private.
      </p>
      <div className="flex flex-wrap gap-2">
        <input
          id="fallback-email"
          type="email"
          dir="ltr"
          className="field min-w-0 flex-1 basis-56"
          placeholder="manager@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="btn-gold btn-gold-sm w-auto" onClick={() => save.mutate(undefined)}>
          Save
        </button>
      </div>
      {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
    </div>
  );
}
