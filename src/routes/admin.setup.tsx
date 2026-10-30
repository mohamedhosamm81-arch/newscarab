import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { bootstrapAdmin, getSetupStatus, PASSWORD_MIN } from "@/features/admin/setup.functions";
import { PasswordStrength } from "@/features/admin/PasswordStrength";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/setup")({
  head: () => ({
    meta: [
      { title: "New Scarab | First Admin Setup" },
      { name: "description", content: "One-time owner account setup for New Scarab." },
      { property: "og:title", content: "New Scarab | First Admin Setup" },
      { property: "og:description", content: "One-time owner account setup for New Scarab." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: SetupPage,
});

function SetupPage() {
  const status = useServerFn(getSetupStatus);
  const create = useServerFn(bootstrapAdmin);
  const { data, isLoading } = useQuery({ queryKey: ["setup-status"], queryFn: () => status() });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupKey, setSetupKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (password.length < PASSWORD_MIN) return setMsg("Password must be at least 12 characters.");
    setBusy(true);
    setMsg(null);
    try {
      const r = await create({ data: { email, password, setupKey } });
      if (r.ok) {
        setPassword("");
        setSetupKey("");
        setDone(true);
      } else
        setMsg(
          r.code === "closed"
            ? "Setup is closed."
            : "Could not create the account. Check your details and owner setup key.",
        );
    } catch {
      setMsg("Could not create the account. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (isLoading) return <div className="panel mx-auto h-64 max-w-md animate-pulse" />;
  return (
    <div className="mx-auto max-w-md">
      {done ? (
        <div className="panel text-center">
          <p className="text-gold">Admin account created.</p>
          <Link to="/admin" className="btn-gold mt-4">
            Go to sign in
          </Link>
        </div>
      ) : !data?.open ? (
        <div className="panel text-center">
          <p>
            {data?.locked
              ? "Owner setup is locked."
              : "Setup is closed. An admin account already exists."}
          </p>
          <Link to="/admin" className="btn-gold mt-4">
            Go to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="panel flex flex-col gap-4">
          <h1 className="text-center text-xl tracking-[0.2em] text-gold uppercase">Create admin</h1>
          <div>
            <label className="label-gold" htmlFor="s-key">
              Owner setup key
            </label>
            <input
              id="s-key"
              type="password"
              autoComplete="off"
              className="field"
              value={setupKey}
              onChange={(e) => setSetupKey(e.target.value)}
              minLength={32}
              maxLength={256}
              required
            />
          </div>
          <div>
            <label className="label-gold" htmlFor="s-email">
              Email
            </label>
            <input
              id="s-email"
              type="email"
              className="field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label-gold" htmlFor="s-pass">
              Password
            </label>
            <input
              id="s-pass"
              type="password"
              autoComplete="new-password"
              className="field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <PasswordStrength value={password} />
          </div>
          {msg && (
            <p role="alert" className="text-sm text-destructive">
              {msg}
            </p>
          )}
          <Button type="submit" className="btn-gold" disabled={busy}>
            {busy ? "Creating…" : "Create admin account"}
          </Button>
        </form>
      )}
    </div>
  );
}
