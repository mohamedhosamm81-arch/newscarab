import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { linkSchema } from "@/features/shared/schemas";
import { db, useAdminMutation } from "../api";

const KEYS = [["admin", "links"]];

interface LinkRow {
  id: string;
  label: string;
  url: string;
  icon: string;
  is_active: boolean;
  sort_order: number;
}

function Row({ l }: { l: LinkRow }) {
  const [f, setF] = useState({ label: l.label, url: l.url });
  const [err, setErr] = useState(false);
  const save = useAdminMutation(async () => {
    const p = linkSchema.safeParse({ ...f, icon: l.icon });
    setErr(!p.success);
    if (!p.success) return { error: { message: "invalid" } };
    return db.from("links").update({ label: p.data.label, url: p.data.url }).eq("id", l.id);
  }, KEYS);
  const toggle = useAdminMutation(
    async () => db.from("links").update({ is_active: !l.is_active }).eq("id", l.id),
    KEYS,
  );
  return (
    <li className={`panel ${l.is_active ? "" : "opacity-50"}`}>
      <p className="mb-2 text-xs text-muted-foreground">{l.icon}</p>
      <div className="flex flex-wrap gap-3">
        <div className="min-w-0 flex-1 basis-40">
          <label className="label-gold" htmlFor={`${l.id}-label`}>
            Label
          </label>
          <input
            id={`${l.id}-label`}
            className="field"
            value={f.label}
            onChange={(e) => setF({ ...f, label: e.target.value })}
          />
        </div>
        <div className="min-w-0 flex-[2] basis-60">
          <label className="label-gold" htmlFor={`${l.id}-url`}>
            URL (https only)
          </label>
          <input
            id={`${l.id}-url`}
            dir="ltr"
            className="field"
            value={f.url}
            onChange={(e) => setF({ ...f, url: e.target.value })}
          />
        </div>
      </div>
      {err && <p className="mt-2 text-sm text-destructive">Only https:// links are allowed.</p>}
      <div className="mt-3 flex gap-2">
        <button className="btn-gold btn-gold-sm w-auto" onClick={() => save.mutate(undefined)}>
          Save
        </button>
        <button className="btn-gold btn-gold-sm w-auto" onClick={() => toggle.mutate(undefined)}>
          {l.is_active ? "Hide" : "Show"}
        </button>
      </div>
    </li>
  );
}

export default function LinksTab() {
  const { data } = useQuery({
    queryKey: KEYS[0]!,
    queryFn: async () => {
      const { data, error } = await db.from("links").select("*").order("sort_order");
      if (error) throw error;
      return data as LinkRow[];
    },
  });
  return (
    <ul className="flex flex-col gap-3">
      {data?.map((l) => (
        <Row key={l.id} l={l} />
      ))}
    </ul>
  );
}
