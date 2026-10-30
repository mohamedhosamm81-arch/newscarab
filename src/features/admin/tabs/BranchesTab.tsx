import { useState } from "react";
import { z } from "zod";
import { db, useAdminMutation, useBranches } from "../api";

const branchSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,40}$/),
  name: z.string().trim().min(1).max(80),
  address: z.string().trim().max(200),
  email: z.string().trim().email().max(120).or(z.literal("")),
});
type Branch = NonNullable<ReturnType<typeof useBranches>["data"]>[number];
const KEYS = [["admin", "branches"]];

function BranchRow({ b }: { b: Branch }) {
  const [f, setF] = useState({ name: b.name, address: b.address ?? "", email: b.email ?? "" });
  const save = useAdminMutation(async () => {
    const p = branchSchema.safeParse({ ...f, slug: b.slug });
    if (!p.success) return { error: { message: "invalid" } };
    return db
      .from("branches")
      .update({ name: p.data.name, address: p.data.address || null, email: p.data.email || null })
      .eq("id", b.id);
  }, KEYS);
  const flag = useAdminMutation(
    async (patch: { coming_soon?: boolean; is_active?: boolean }) =>
      db.from("branches").update(patch).eq("id", b.id),
    KEYS,
  );
  return (
    <li className={`panel ${b.is_active ? "" : "opacity-50"}`}>
      <p className="mb-2 text-xs text-muted-foreground">/{b.slug}</p>
      <div className="flex flex-wrap gap-3">
        {(["name", "address", "email"] as const).map((k) => (
          <div key={k} className="min-w-0 flex-1 basis-48">
            <label className="label-gold" htmlFor={`${b.id}-${k}`}>
              {k}
            </label>
            <input
              id={`${b.id}-${k}`}
              className="field"
              value={f[k]}
              onChange={(e) => setF({ ...f, [k]: e.target.value })}
            />
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn-gold btn-gold-sm w-auto" onClick={() => save.mutate(undefined)}>
          Save
        </button>
        <button
          className="btn-gold btn-gold-sm w-auto"
          onClick={() => flag.mutate({ coming_soon: !b.coming_soon })}
        >
          {b.coming_soon ? "Open branch" : "Set Coming Soon"}
        </button>
        <button
          className="btn-gold btn-gold-sm w-auto"
          onClick={() =>
            (b.is_active ? window.confirm("Hide this branch?") : true) &&
            flag.mutate({ is_active: !b.is_active })
          }
        >
          {b.is_active ? "Deactivate" : "Activate"}
        </button>
      </div>
    </li>
  );
}

export default function BranchesTab() {
  const { data } = useBranches();
  const [n, setN] = useState({ slug: "", name: "", address: "", email: "" });
  const add = useAdminMutation(
    async () => {
      const p = branchSchema.safeParse(n);
      if (!p.success) return { error: { message: "invalid" } };
      const order = Math.max(0, ...(data ?? []).map((b) => b.sort_order)) + 1;
      return db.from("branches").insert({
        slug: p.data.slug,
        name: p.data.name,
        address: p.data.address || null,
        email: p.data.email || null,
        coming_soon: true,
        sort_order: order,
      });
    },
    KEYS,
    "Branch added",
  );
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-3">
        {data?.map((b) => (
          <BranchRow key={b.id} b={b} />
        ))}
      </ul>
      <form
        className="panel flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          add.mutate(undefined);
        }}
      >
        <h2 className="w-full text-gold">New branch (starts as Coming Soon)</h2>
        {(["slug", "name", "address", "email"] as const).map((k) => (
          <div key={k} className="min-w-0 flex-1 basis-40">
            <label className="label-gold" htmlFor={`new-${k}`}>
              {k}
            </label>
            <input
              id={`new-${k}`}
              className="field"
              value={n[k]}
              onChange={(e) => setN({ ...n, [k]: e.target.value })}
            />
          </div>
        ))}
        <button className="btn-gold btn-gold-sm w-auto self-end">Add branch</button>
      </form>
    </div>
  );
}
