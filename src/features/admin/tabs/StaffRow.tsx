import { useState } from "react";
import { staffSchema } from "@/features/shared/schemas";
import { db, useAdminMutation } from "../api";

export interface StaffRecord {
  id: string;
  name: string;
  department: "management" | "accounting" | "cashier" | "sales" | "delivery";
  title: string | null;
  email: string | null;
  phone: string | null;
  sort_order: number;
  is_active: boolean;
}

export function StaffRow({
  member,
  keys,
  onUp,
  onDown,
}: {
  member: StaffRecord;
  keys: string[][];
  onUp?: (() => void) | undefined;
  onDown?: (() => void) | undefined;
}) {
  const [form, setForm] = useState({
    name: member.name,
    title: member.title ?? "",
    email: member.email ?? "",
    phone: member.phone ?? "",
  });
  const [err, setErr] = useState<string | null>(null);
  const save = useAdminMutation(async () => {
    const p = staffSchema.safeParse({ ...form, department: member.department });
    if (!p.success) {
      setErr(p.error.issues.map((i) => `${i.path.join(".")}: invalid`).join(", "));
      return { error: { message: "invalid" } };
    }
    setErr(null);
    return db
      .from("staff")
      .update({
        name: p.data.name,
        title: p.data.title || null,
        email: p.data.email || null,
        phone: p.data.phone || null,
      })
      .eq("id", member.id);
  }, keys);
  const toggle = useAdminMutation(async () => {
    if (member.is_active && !window.confirm(`Hide ${member.name} from the public page?`))
      return { error: { message: "cancelled" } };
    return db.from("staff").update({ is_active: !member.is_active }).eq("id", member.id);
  }, keys);
  const remove = useAdminMutation(
    async () => {
      if (window.prompt(`Type DELETE to permanently remove ${member.name}`) !== "DELETE")
        return { error: { message: "cancelled" } };
      return db.from("staff").delete().eq("id", member.id);
    },
    keys,
    "Deleted",
  );

  const input = (k: keyof typeof form, label: string, type = "text") => (
    <div className="min-w-0 flex-1 basis-40">
      <label className="label-gold" htmlFor={`${member.id}-${k}`}>
        {label}
      </label>
      <input
        id={`${member.id}-${k}`}
        type={type}
        dir={k === "name" || k === "title" ? undefined : "ltr"}
        className="field"
        value={form[k]}
        onChange={(e) => setForm({ ...form, [k]: e.target.value })}
      />
    </div>
  );

  return (
    <li className={`panel ${member.is_active ? "" : "opacity-50"}`}>
      <div className="flex flex-wrap gap-3">
        {input("name", "Name")}
        {input("title", "Title override")}
        {input("email", "Email", "email")}
        {input("phone", "Phone (01…)", "tel")}
      </div>
      {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn-gold btn-gold-sm w-auto" onClick={() => save.mutate(undefined)}>
          Save
        </button>
        <button
          className="btn-gold btn-gold-sm w-auto"
          onClick={onUp}
          disabled={!onUp}
          aria-label={`Move ${member.name} up`}
        >
          ↑
        </button>
        <button
          className="btn-gold btn-gold-sm w-auto"
          onClick={onDown}
          disabled={!onDown}
          aria-label={`Move ${member.name} down`}
        >
          ↓
        </button>
        <button className="btn-gold btn-gold-sm w-auto" onClick={() => toggle.mutate(undefined)}>
          {member.is_active ? "Deactivate" : "Activate"}
        </button>
        <button
          className="btn-gold btn-gold-sm w-auto text-destructive"
          onClick={() => remove.mutate(undefined)}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
