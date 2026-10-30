import { useQuery } from "@tanstack/react-query";
import { db } from "../api";

export default function ActivityTab() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "audit"],
    queryFn: async () => {
      const { data, error } = await db
        .from("audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data;
    },
  });
  const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });
  if (isLoading) return <div className="panel h-64 animate-pulse" />;
  if (!data?.length)
    return <p className="panel text-center text-muted-foreground">No changes recorded yet.</p>;
  return (
    <div className="panel overflow-x-auto">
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
          {data.map((r) => (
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
