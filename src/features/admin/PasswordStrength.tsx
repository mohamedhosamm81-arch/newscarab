export function passwordScore(pw: string): number {
  if (pw.length < 12) return 0;
  let s = 1;
  if (pw.length >= 16) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}

const LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"] as const;

export function PasswordStrength({ value }: { value: string }) {
  const score = passwordScore(value);
  return (
    <div aria-live="polite" className="mt-2">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1 flex-1 ${i < score ? "bg-gold" : "bg-muted"}`} />
        ))}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{LABELS[score]} · minimum 12 characters</p>
    </div>
  );
}
