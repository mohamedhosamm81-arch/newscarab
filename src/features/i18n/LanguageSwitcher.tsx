import { useEffect, useRef, useState } from "react";
import { getRouteApi, useLocation, useNavigate } from "@tanstack/react-router";

const langRoute = getRouteApi("/$lang");
import { GlobeIcon } from "@/components/icons";
import { useI18n } from "./context";
import { LOCALES, getLocale, saveLocale, type LocaleCode } from "./registry";

export function LanguageSwitcher() {
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { data } = langRoute.useLoaderData();
  const visible = LOCALES.filter(
    (l) =>
      l.code === "en" || data.enabledLocales.length === 0 || data.enabledLocales.includes(l.code),
  );

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLButtonElement>("[aria-current='true']")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function choose(code: LocaleCode) {
    saveLocale(code);
    setOpen(false);
    const rest = location.pathname.split("/").slice(2).join("/");
    void navigate({
      href: `/${code}${rest ? `/${rest}` : ""}${location.searchStr}`,
      replace: true,
    });
  }

  const current = getLocale(locale).nativeName;
  return (
    <div className="relative z-20 -mt-4 flex items-center justify-end gap-2 pb-6">
      <a
        href="/admin"
        className="btn-gold btn-gold-sm w-auto px-3 py-1 text-[0.65rem]"
        aria-label="Admin login"
      >
        Login
      </a>
      <button
        type="button"
        className="btn-gold btn-gold-sm w-auto"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t("lang.button", { language: current })}
        onClick={() => setOpen(true)}
      >
        <GlobeIcon />
        <span>{current}</span>
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("lang.choose")}
            className="fade-up w-full max-w-sm border border-border bg-popover p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-4 text-center text-sm tracking-[0.2em] text-gold uppercase">
              {t("lang.choose")}
            </h2>
            <ul className="grid grid-cols-2 gap-2">
              {visible.map((l) => (
                <li key={l.code}>
                  <button
                    type="button"
                    lang={l.code}
                    dir={l.dir}
                    aria-current={l.code === locale}
                    className={`btn-gold btn-gold-sm normal-case tracking-normal ${l.code === locale ? "bg-gold text-primary-foreground" : ""}`}
                    onClick={() => choose(l.code)}
                  >
                    {l.nativeName}
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="mt-4 w-full py-3 text-xs tracking-[0.2em] text-muted-foreground uppercase"
              onClick={() => setOpen(false)}
            >
              {t("lang.close")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
