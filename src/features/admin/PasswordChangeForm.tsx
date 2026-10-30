import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { changeAdminPassword } from "./access.functions";
import { PASSWORD_MIN } from "./access-policy";
import { PasswordStrength } from "./PasswordStrength";

export function PasswordChangeForm({
  recovery = false,
  required = false,
  onDone,
}: {
  recovery?: boolean;
  required?: boolean;
  onDone?: () => void;
}) {
  const change = useServerFn(changeAdminPassword);
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password.length < PASSWORD_MIN || password !== confirm)
      return setMessage("Use at least 12 characters and matching passwords.");
    setBusy(true);
    try {
      const result = await change({
        data: { password, currentPassword: recovery ? undefined : current, recovery },
      });
      if (!result.ok)
        return setMessage(
          "Could not change your password. Check your current password or request a new email link.",
        );
      setCurrent("");
      setPassword("");
      setConfirm("");
      setMessage("Password changed.");
      onDone?.();
    } catch {
      setMessage("Could not change your password. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="panel flex max-w-md flex-col gap-3">
      <h1 className="text-xl text-gold">
        {required ? "Step 1 · Change your password" : "Change password"}
      </h1>
      {!recovery && (
        <label className="label-gold">
          Current password
          <input
            type="password"
            autoComplete="current-password"
            className="field mt-2"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            required
          />
        </label>
      )}
      <label className="label-gold">
        New password
        <input
          type="password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN}
          maxLength={128}
          className="field mt-2"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      <PasswordStrength value={password} />
      <label className="label-gold">
        Confirm new password
        <input
          type="password"
          autoComplete="new-password"
          className="field mt-2"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
        />
      </label>
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
      <Button type="submit" className="btn-gold" disabled={busy}>
        {busy ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
