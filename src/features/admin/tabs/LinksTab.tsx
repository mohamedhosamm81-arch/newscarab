import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { linkSchema } from "@/features/shared/schemas";
import {
  officialLinkRows,
  officialLinkValues,
  type OfficialLinkRow,
} from "@/features/shared/official-links";
import { db, useAdminMutation } from "../api";

const KEYS = [["admin", "links"]];

function Row({ l }: { l: OfficialLinkRow }) {
  const [f, setF] = useState({ label: l.label, url: l.url });
  const [err, setErr] = useState(false);
  const fieldId = l.id ?? l.icon;
  const save = useAdminMutation(async () => {
    const p = linkSchema.safeParse({ ...f, icon: l.icon });
    setErr(!p.success);
    if (!p.success) return { error: { message: "invalid" } };
    const values = officialLinkValues(p.data);
    return l.id
      ? db.from("links").update(values).eq("id", l.id)
      : db.from("links").insert({ ...values, sort_order: l.sort_order });
  }, KEYS);
  return (
    <li className="panel">
      <p className="mb-2 text-xs text-muted-foreground">{l.icon}</p>
      <div className="flex flex-wrap gap-3">
        <div className="min-w-0 flex-1 basis-40">
          <label className="label-gold" htmlFor={`${fieldId}-label`}>
            Label
          </label>
          <input
            id={`${fieldId}-label`}
            className="field"
            value={f.label}
            onChange={(e) => setF({ ...f, label: e.target.value })}
          />
        </div>
        <div className="min-w-0 flex-[2] basis-60">
          <label className="label-gold" htmlFor={`${fieldId}-url`}>
            URL (https only)
          </label>
          <input
            id={`${fieldId}-url`}
            dir="ltr"
            className="field"
            value={f.url}
            onChange={(e) => setF({ ...f, url: e.target.value })}
          />
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Leave the URL empty and save to hide this link. Add a URL and save to show it.
      </p>
      {err && <p className="mt-2 text-sm text-destructive">Only https:// links are allowed.</p>}
      <div className="mt-3 flex gap-2">
        <button
          className="btn-gold btn-gold-sm w-auto"
          disabled={save.isPending}
          onClick={() => save.mutate(undefined)}
        >
          {save.isPending ? "Saving…" : "Save"}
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
      return officialLinkRows(data ?? []);
    },
  });
  return (
    <ul className="flex flex-col gap-3">
      {data?.map((l) => (
        <Row key={`${l.id ?? l.icon}:${l.url}:${l.label}:${l.is_active}`} l={l} />
      ))}
    </ul>
  );
}
