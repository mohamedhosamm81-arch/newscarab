import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PasswordChangeForm } from "../PasswordChangeForm";
import { AdminsSection } from "./AdminsSection";
import { Button } from "@/components/ui/button";

export function MfaSection() {
  const [enrolled, setEnrolled] = useState<boolean | null>(null);
  const [pending, setPending] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase.auth.mfa.listFactors();
    setEnrolled(!!data?.totp.some((f) => f.status === "verified"));
  };
  useEffect(() => void load(), []);

  async function start() {
    const { data: list } = await supabase.auth.mfa.listFactors();
    for (const f of list?.all ?? [])
      if (f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "New Scarab admin",
    });
    if (error || !data) return setMsg("Could not start enrollment.");
    setPending({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }
  async function verify(e: FormEvent) {
    e.preventDefault();
    if (!pending) return;
    const { error } = await supabase.auth.mfa.challengeAndVerify({
      factorId: pending.id,
      code: code.trim(),
    });
    if (error) return setMsg("Invalid code. Try again.");
    setPending(null);
    setMsg("Authenticator enabled. It will be required at every sign-in.");
    void load();
  }

  return (
    <section className="panel">
      <h2 className="mb-2 text-gold">Authenticator app (2-step sign-in)</h2>
      <p className="text-sm">
        Status: {enrolled === null ? "…" : enrolled ? "Enabled ✓" : "Not enabled"}
      </p>
      {!enrolled && !pending && (
        <Button className="btn-gold btn-gold-sm mt-3 w-auto" onClick={start}>
          Enable authenticator
        </Button>
      )}
      {pending && (
        <form onSubmit={verify} className="mt-3 flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            Scan this code with Google Authenticator, Microsoft Authenticator or 1Password, then
            enter the 6-digit code.
          </p>
          <img
            src={pending.qr}
            alt="Authenticator QR code"
            className="h-48 w-48 bg-foreground p-2"
          />
          <p className="text-xs break-all text-muted-foreground">
            Manual key: <bdi dir="ltr">{pending.secret}</bdi>
          </p>
          <input
            className="field max-w-xs text-center tracking-[0.5em]"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-label="6-digit code"
          />
          <Button type="submit" className="btn-gold btn-gold-sm w-auto self-start">
            Confirm
          </Button>
        </form>
      )}
      {msg && (
        <p role="status" className="mt-2 text-sm">
          {msg}
        </p>
      )}
    </section>
  );
}

export default function SecurityTab() {
  return (
    <div className="flex flex-col gap-4">
      <MfaSection />
      <PasswordChangeForm />
      <AdminsSection />
    </div>
  );
}
