import type { ReactNode } from "react";

export function Wordmark({ subtitle }: { subtitle: string }) {
  return (
    <header className="fade-up flex flex-col items-center gap-3 pt-6 pb-8 text-center">
      <Monogram className="h-14 w-14" />
      <p
        className="text-gold-gradient font-display text-4xl font-semibold tracking-[0.18em]"
        lang="en"
      >
        NEW SCARAB
      </p>
      <div className="hairline w-24" />
      <p className="text-xs tracking-[0.3em] text-muted-foreground uppercase">{subtitle}</p>
    </header>
  );
}

export function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="none" stroke="var(--gold)" strokeWidth="1.2" />
      <text
        x="32"
        y="40"
        textAnchor="middle"
        fontFamily="Cinzel, serif"
        fontSize="22"
        fill="var(--gold)"
      >
        NS
      </text>
    </svg>
  );
}

export function SectionHeading({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <div className="mt-12 mb-5 flex flex-col items-center gap-3">
      <h2 id={id} className="text-center text-lg tracking-[0.2em] text-gold uppercase">
        {children}
      </h2>
      <div className="hairline w-full" />
    </div>
  );
}

export function Ltr({ children }: { children: ReactNode }) {
  return (
    <bdi dir="ltr" className="ltr-iso">
      {children}
    </bdi>
  );
}
