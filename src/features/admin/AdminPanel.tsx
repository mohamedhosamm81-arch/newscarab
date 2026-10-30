import { lazy, Suspense, useState } from "react";

const TABS = {
  staff: lazy(() => import("./tabs/StaffTab")),
  branches: lazy(() => import("./tabs/BranchesTab")),
  links: lazy(() => import("./tabs/LinksTab")),
  translations: lazy(() => import("./tabs/TranslationsTab")),
  inbox: lazy(() => import("./tabs/InboxTab")),
  stats: lazy(() => import("./tabs/StatsTab")),
  activity: lazy(() => import("./tabs/ActivityTab")),
  security: lazy(() => import("./tabs/SecurityTab")),
  qr: lazy(() => import("./tabs/QrTab")),
} as const;
type Tab = keyof typeof TABS;
const LABELS: Record<Tab, string> = {
  staff: "Staff", branches: "Branches", links: "Links", translations: "Translations", inbox: "Ratings",
  stats: "Visits", activity: "Activity", security: "Security", qr: "QR code",
};

export function AdminPanel({ email, mfaEnrolled, onSignOut }: { email: string; mfaEnrolled: boolean; onSignOut: () => void }) {
  const [tab, setTab] = useState<Tab>(mfaEnrolled ? "inbox" : "security");
  const Current = TABS[tab];
  return (
    <div>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-2xl tracking-[0.2em] text-gold">NEW SCARAB · ADMIN</p>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>{email}</span>
          <button className="btn-gold btn-gold-sm w-auto" onClick={onSignOut}>Sign out</button>
        </div>
      </header>
      {!mfaEnrolled && (
        <p role="status" className="panel mb-4 border-gold text-sm">
          Protect this account: enable an authenticator app in <button className="text-gold underline" onClick={() => setTab("security")}>Security</button>.
        </p>
      )}
      <nav aria-label="Admin sections" className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {(Object.keys(TABS) as Tab[]).map((t) => (
          <button key={t} aria-current={tab === t} onClick={() => setTab(t)}
            className={`btn-gold btn-gold-sm w-auto shrink-0 ${tab === t ? "bg-gold text-primary-foreground" : ""}`}>
            {LABELS[t]}
          </button>
        ))}
      </nav>
      <Suspense fallback={<div className="panel h-64 animate-pulse" />}>
        <Current />
      </Suspense>
    </div>
  );
}
