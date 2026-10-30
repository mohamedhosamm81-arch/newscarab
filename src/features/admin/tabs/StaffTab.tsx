import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DEPARTMENTS } from "@/data/seed";
import { staffSchema } from "@/features/shared/schemas";
import { db, useAdminMutation, useBranches } from "../api";
import { StaffRow, type StaffRecord } from "./StaffRow";

export default function StaffTab() {
  const { data: branches } = useBranches();
  const [branchId, setBranchId] = useState<string>("");
  const active = branchId || branches?.find((b) => !b.coming_soon)?.id || "";
  const { data: staff, isLoading } = useQuery({
    queryKey: ["admin", "staff", active],
    enabled: !!active,
    queryFn: async () => {
      const { data, error } = await db
        .from("staff")
        .select("*")
        .eq("branch_id", active)
        .order("sort_order");
      if (error) throw error;
      return data as StaffRecord[];
    },
  });
  const keys = [["admin", "staff", active]];
  const swap = useAdminMutation(
    async ([a, b]: [StaffRecord, StaffRecord]) => {
      const r1 = await db.from("staff").update({ sort_order: -1 }).eq("id", a.id);
      if (r1.error) return r1;
      const r2 = await db.from("staff").update({ sort_order: a.sort_order }).eq("id", b.id);
      if (r2.error) return r2;
      return db.from("staff").update({ sort_order: b.sort_order }).eq("id", a.id);
    },
    keys,
    "Order updated",
  );
  const add = useAdminMutation(
    async (dept: (typeof DEPARTMENTS)[number]) => {
      const name = window.prompt("Full name of the new staff member");
      if (!name || !staffSchema.shape.name.safeParse(name).success)
        return { error: { message: "cancelled" } };
      const max = Math.max(
        0,
        ...(staff ?? []).filter((s) => s.department === dept).map((s) => s.sort_order),
      );
      return db
        .from("staff")
        .insert({ branch_id: active, department: dept, name: name.trim(), sort_order: max + 1 });
    },
    keys,
    "Staff member added",
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="max-w-xs">
        <label className="label-gold" htmlFor="st-branch">
          Branch
        </label>
        <select
          id="st-branch"
          className="field"
          value={active}
          onChange={(e) => setBranchId(e.target.value)}
        >
          {branches?.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>
      {isLoading && <div className="panel h-40 animate-pulse" />}
      {DEPARTMENTS.map((dept) => {
        const list = (staff ?? []).filter((s) => s.department === dept);
        return (
          <section key={dept}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg tracking-[0.15em] text-gold uppercase">
                {dept} ({list.length})
              </h2>
              <button className="btn-gold btn-gold-sm w-auto" onClick={() => add.mutate(dept)}>
                + Add
              </button>
            </div>
            <ul className="flex flex-col gap-2">
              {list.map((s, i) => (
                <StaffRow
                  key={s.id}
                  member={s}
                  keys={keys}
                  onUp={i > 0 ? () => swap.mutate([s, list[i - 1]!]) : undefined}
                  onDown={i < list.length - 1 ? () => swap.mutate([s, list[i + 1]!]) : undefined}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
