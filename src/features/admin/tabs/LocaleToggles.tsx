import { useQuery } from "@tanstack/react-query";
import { LOCALES } from "@/features/i18n/registry";
import { db, useAdminMutation } from "../api";

export function LocaleToggles() {
  const { data: enabled } = useQuery({
    queryKey: ["admin", "enabled-locales"],
    queryFn: async () => {
      const { data } = await db
        .from("site_settings")
        .select("value")
        .eq("key", "enabled_locales")
        .maybeSingle();
      return Array.isArray(data?.value) ? (data.value as string[]) : LOCALES.map((l) => l.code);
    },
  });
  const save = useAdminMutation(
    async (next: string[]) =>
      db.from("site_settings").upsert({ key: "enabled_locales", value: next }),
    [["admin", "enabled-locales"]],
  );
  return (
    <fieldset className="panel">
      <legend className="label-gold px-1">Languages shown to visitors</legend>
      <div className="flex flex-wrap gap-3">
        {LOCALES.map((l) => (
          <label key={l.code} className="flex min-h-12 items-center gap-2 text-sm">
            <input
              type="checkbox"
              disabled={l.code === "en"}
              checked={enabled?.includes(l.code) ?? true}
              onChange={(e) => {
                const cur = enabled ?? [];
                save.mutate(e.target.checked ? [...cur, l.code] : cur.filter((c) => c !== l.code));
              }}
            />
            {l.nativeName}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
