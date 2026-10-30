import { useQuery } from "@tanstack/react-query";
import { db } from "../api";

const DAY = 864e5;

export default function StatsTab() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "scans"],
    queryFn: async () => {
      const { data, error } = await db.rpc("get_visit_stats");
      if (error) throw error;
      return data as unknown as {
        today: number;
        week: number;
        month: number;
        qr: number;
        days: { d: string; n: number }[];
        branches: [string, number][];
        sources: [string, number][];
        languages: [string, number][];
      };
    },
  });
  if (isLoading || !data) return <div className="panel h-64 animate-pulse" />;
  const now = Date.now();
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now - (29 - i) * DAY).toISOString().slice(0, 10);
    return { d, n: data.days.find((x) => x.d === d)?.n ?? 0 };
  });
  const max = Math.max(1, ...days.map((x) => x.n));
  const nf = new Intl.NumberFormat("en");

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Today", data.today],
          ["7 days", data.week],
          ["30 days", data.month],
          ["From QR", data.qr],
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
          ["By branch", data.branches],
          ["QR vs direct", data.sources],
          ["By language", data.languages],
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
