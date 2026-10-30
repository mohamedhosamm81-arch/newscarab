import { useI18n } from "@/features/i18n/context";

export function StaffSearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useI18n();
  return (
    <div role="search" className="relative mt-10">
      <label htmlFor="staff-search" className="sr-only">
        {t("search.label")}
      </label>
      <input
        id="staff-search"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t("search.placeholder")}
        className="w-full border border-gold bg-background/60 py-3 ps-4 pe-12 text-base text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:shadow-[var(--shadow-gold)]"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={t("search.clear")}
          className="absolute inset-y-0 end-0 flex w-12 items-center justify-center text-gold"
        >
          ✕
        </button>
      )}
    </div>
  );
}

export function matchesStaff(query: string, fields: (string | null)[]): boolean {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return true;
  return fields.some((f) => f?.toLocaleLowerCase().includes(q));
}
