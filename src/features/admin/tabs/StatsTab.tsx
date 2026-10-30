import { useQuery } from "@tanstack/react-query";
import { db, useBranches } from "../api";

const DAY = 864e5;

export default function StatsTab() {
  const { data: branches } = useBranches();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "scans"],
    queryFn: async () => {
      const since = new Date(Date.now() - 30 * DAY).toISOString();
      const { data, error } = await db
        .from("scan_events")
        .select("branch_id, source, language, created_at")
        .gte("created_at", since)
        .limit(10000);
      if (error) throw error;
      return data;
    },
  });
  if (isLoading || !data) return <div className="panel h-64 animate-pulse" />;
  const now = Date.now();
  const startToday = new Date();
  startToday.setHours(0, 0, 0, 0);
  type Row = { branch_id: string | null; created_at: string; language: string; source: string };
  const count = (fn: (r: Row) => boolean) => data.filter(fn).length;
  const group = (key: (r: Row) => string) => {
    const m = new Map<string, number>();
    data.forEach((r) => m.set(key(r), (m.get(key(r)) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now - (29 - i) * DAY).toISOString().slice(0, 10);
    return { d, n: count((r) => r.created_at.slice(0, 10) === d) };
  });
  const max = Math.max(1, ...days.map((x) => x.n));
  const nf = new Intl.NumberFormat("en");

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Today", count((r) => new Date(r.created_at) >= startToday)],
          ["7 days", count((r) => now - Date.parse(r.created_at) < 7 * DAY)],
          ["30 days", data.length],
          ["From QR", count((r) => r.source === "qr")],
        ].map(([l, n]) => (
          <div key={l} className="panel text-center">
            <p className="text-3xl text-gold">{nf.format(Number(n))}</p>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">{l}</p>
          </div>
        ))}
      </div>
      <div className="panel">
        <p className="label-gold">Visits per day (30 days)</p>
        <div className="flex h-32 items-end gap-1" role="img" aria-label="Daily visits chart">
          {days.map((x) => (
            <div
              key={x.d}
              title={`${x.d}: ${x.n}`}
              className="flex-1 bg-gold"
              style={{ height: `${(x.n / max) * 100}%`, minHeight: x.n ? 2 : 0 }}
            />
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["By branch", group((r) => branches?.find((b) => b.id === r.branch_id)?.name ?? "Home")],
          ["QR vs direct", group((r) => r.source)],
          ["By language", group((r) => r.language)],
        ].map(([title, rows]) => (
          <div key={title as string} className="panel">
            <p className="label-gold">{title as string}</p>
            <ul className="text-sm">
              {(rows as [string, number][]).map(([k, n]) => (
                <li key={k} className="flex justify-between py-1">
                  <span>{k}</span>
                  <span className="text-gold">{n}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
