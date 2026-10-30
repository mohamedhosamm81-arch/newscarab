import { useI18n } from "@/features/i18n/context";

const STARS = [1, 2, 3, 4, 5] as const;

export function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const { t } = useI18n();
  return (
    <div role="radiogroup" className="flex justify-center gap-1" dir="ltr">
      {STARS.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={t("feedback.stars", { count: String(n) })}
          onClick={() => onChange(n)}
          className={`flex h-12 w-12 items-center justify-center text-3xl transition-colors ${n <= value ? "text-gold" : "text-muted-foreground/40 hover:text-gold-soft"}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
