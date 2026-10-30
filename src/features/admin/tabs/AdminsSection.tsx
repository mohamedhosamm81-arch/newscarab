import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { UserPlus, UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inviteAdmin, listAdmins, removeAdmin } from "../access.functions";

export function AdminsSection() {
  const list = useServerFn(listAdmins);
  const invite = useServerFn(inviteAdmin);
  const remove = useServerFn(removeAdmin);
  const qc = useQueryClient();
  const { data: admins, error } = useQuery({
    queryKey: ["admin-members"],
    queryFn: () => list(),
    staleTime: 30_000,
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await invite({ data: { email, currentPassword: password } });
      setMessage(
        result.ok
          ? "Invitation sent. The new admin must set a password and enable an authenticator."
          : "Could not invite this address. Check email delivery and try again.",
      );
      if (result.ok) {
        setEmail("");
        await qc.invalidateQueries({ queryKey: ["admin-members"] });
      }
    } catch {
      setMessage("Invitation refused. Check your current password and try again.");
    } finally {
      setPassword("");
      setBusy(false);
    }
  }
  async function revoke(id: string) {
    if (!password || !window.confirm("Remove this account’s admin access?")) return;
    setBusy(true);
    try {
      const result = await remove({ data: { userId: id, currentPassword: password } });
      setMessage(
        result.ok ? "Admin access removed." : "Removal refused. The last admin cannot be removed.",
      );
      await qc.invalidateQueries({ queryKey: ["admin-members"] });
    } catch {
      setMessage("Removal refused. Check your current password and try again.");
    } finally {
      setPassword("");
      setBusy(false);
    }
  }
  return (
    <section className="panel">
      <h2 className="mb-3 text-gold">Admin accounts</h2>
      <form onSubmit={submit} className="flex max-w-md flex-col gap-3">
        <label className="label-gold">
          New admin email
          <input
            type="email"
            className="field mt-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="label-gold">
          Your current password
          <input
            type="password"
            autoComplete="current-password"
            className="field mt-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <Button type="submit" disabled={busy}>
          <UserPlus />
          Send invitation
        </Button>
      </form>
      {error && <p role="alert">Could not load admin accounts.</p>}
      <ul className="mt-4 divide-y divide-border">
        {admins?.map((admin) => (
          <li key={admin.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span className="break-all">
              {admin.email}
              {admin.self ? " (you)" : ""}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={busy || !password || admins.length <= 1}
              onClick={() => void revoke(admin.id)}
            >
              <UserMinus />
              Remove access
            </Button>
          </li>
        ))}
      </ul>
      {message && (
        <p role="status" className="mt-3 text-sm">
          {message}
        </p>
      )}
    </section>
  );
}
