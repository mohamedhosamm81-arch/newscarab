import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60_000;

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fails, setFails] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [busy, setBusy] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetMessage, setResetMessage] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (resetMode) {
      setBusy(true);
      try {
        await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
      } catch {
        // Same response for unknown addresses and delivery failures prevents enumeration.
      } finally {
        setBusy(false);
        setResetMessage(
          "If this address has an account, a password-reset email will arrive shortly.",
        );
      }
      return;
    }
    if (Date.now() < lockedUntil) return setError("Too many attempts. Please wait a minute.");
    setBusy(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (err) {
      const n = fails + 1;
      setFails(n);
      if (n >= MAX_ATTEMPTS) {
        setLockedUntil(Date.now() + LOCKOUT_MS);
        setFails(0);
      }
      setError("Invalid email or password");
    }
  }

  return (
    <form onSubmit={submit} className="panel flex flex-col gap-4">
      <h1 className="text-center text-xl tracking-[0.2em] text-gold uppercase">
        {resetMode ? "Reset password" : "Admin sign in"}
      </h1>
      <div>
        <label className="label-gold" htmlFor="a-email">
          Email
        </label>
        <input
          id="a-email"
          type="email"
          autoComplete="username"
          className="field"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      {!resetMode && (
        <div>
          <label className="label-gold" htmlFor="a-pass">
            Password
          </label>
          <input
            id="a-pass"
            type="password"
            autoComplete="current-password"
            className="field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {resetMessage && (
        <p role="status" className="text-sm">
          {resetMessage}
        </p>
      )}
      <Button type="submit" className="btn-gold" disabled={busy}>
        {busy ? "Please wait…" : resetMode ? "Send reset email" : "Sign in"}
      </Button>
      <Button
        type="button"
        variant="link"
        onClick={() => {
          setResetMode(!resetMode);
          setError(null);
          setResetMessage("");
          setPassword("");
        }}
      >
        {resetMode ? "Back to sign in" : "Forgot password?"}
      </Button>
    </form>
  );
}

export function MfaChallenge({ onSignOut }: { onSignOut: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const { data: factors } = await supabase.auth.mfa.listFactors();
    const factor = factors?.totp.find((f) => f.status === "verified");
    if (!factor) return setError("No authenticator found.");
    const { error: err } = await supabase.auth.mfa.challengeAndVerify({
      factorId: factor.id,
      code: code.trim(),
    });
    if (err) setError("Invalid code. Please try again.");
  }

  return (
    <form onSubmit={submit} className="panel flex flex-col gap-4">
      <h1 className="text-center text-xl tracking-[0.2em] text-gold uppercase">
        Authenticator code
      </h1>
      <p className="text-center text-sm text-muted-foreground">
        Enter the 6-digit code from your authenticator app.
      </p>
      <input
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        className="field text-center tracking-[0.5em]"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        aria-label="Authenticator code"
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <button className="btn-gold">Verify</button>
      <button type="button" className="text-xs text-muted-foreground underline" onClick={onSignOut}>
        Sign out
      </button>
    </form>
  );
}
