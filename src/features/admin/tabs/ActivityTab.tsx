import { useQuery } from "@tanstack/react-query";
import { db } from "../api";
import { useState } from "react";
import { Pagination, PAGE_SIZE } from "@/components/admin/Pagination";

export default function ActivityTab() {
  const [page, setPage] = useState(0);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "audit", page],
    queryFn: async () => {
      const { data, error } = await db
        .from("audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
      if (error) throw error;
      return data;
    },
  });
  const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });
  if (isLoading) return <div className="panel h-64 animate-pulse" />;
  if (!data?.length)
    return <p className="panel text-center text-muted-foreground">No changes recorded yet.</p>;
  return (
    <div className="overflow-x-auto">
      <Pagination page={page} hasNext={(data?.length ?? 0) > PAGE_SIZE} onChange={setPage} />
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-widest text-gold">
          <tr>
            <th className="p-2">When</th>
            <th className="p-2">Action</th>
            <th className="p-2">Table</th>
            <th className="p-2">Fields</th>
            <th className="p-2">By</th>
          </tr>
        </thead>
        <tbody>
          {data.slice(0, PAGE_SIZE).map((r) => (
            <tr key={r.id} className="border-t border-border">
              <td className="p-2 whitespace-nowrap">{fmt.format(new Date(r.created_at))}</td>
              <td className="p-2">{r.action}</td>
              <td className="p-2">{r.table_name}</td>
              <td className="p-2 text-muted-foreground">
                {r.changed_fields?.filter((f) => f !== "id").join(", ")}
              </td>
              <td className="p-2 text-muted-foreground">
                {r.actor_id ? `${r.actor_id.slice(0, 8)}…` : "system"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
