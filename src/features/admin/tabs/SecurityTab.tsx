import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PASSWORD_MIN } from "../setup.functions";
import { PasswordStrength } from "../PasswordStrength";

function MfaSection() {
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
        <button className="btn-gold btn-gold-sm mt-3 w-auto" onClick={start}>
          Enable authenticator
        </button>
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
          <button className="btn-gold btn-gold-sm w-auto self-start">Confirm</button>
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

function PasswordSection() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (next.length < PASSWORD_MIN) return setMsg("New password must be at least 12 characters.");
    const { error } = await supabase.auth.updateUser({
      password: next,
      current_password: current,
    } as { password: string });
    setMsg(
      error ? "Could not change the password. Check your current password." : "Password changed.",
    );
    if (!error) {
      setCurrent("");
      setNext("");
    }
  }
  return (
    <form onSubmit={submit} className="panel flex max-w-md flex-col gap-3">
      <h2 className="text-gold">Change password</h2>
      <div>
        <label className="label-gold" htmlFor="cur-pw">
          Current password
        </label>
        <input
          id="cur-pw"
          type="password"
          autoComplete="current-password"
          className="field"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          required
        />
      </div>
      <div>
        <label className="label-gold" htmlFor="new-pw">
          New password
        </label>
        <input
          id="new-pw"
          type="password"
          autoComplete="new-password"
          className="field"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          required
        />
        <PasswordStrength value={next} />
      </div>
      {msg && (
        <p role="status" className="text-sm">
          {msg}
        </p>
      )}
      <button className="btn-gold btn-gold-sm w-auto self-start">Update password</button>
    </form>
  );
}

export default function SecurityTab() {
  return (
    <div className="flex flex-col gap-4">
      <MfaSection />
      <PasswordSection />
    </div>
  );
}
