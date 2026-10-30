import { useEffect } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { detectLocale, readSavedLocale } from "./registry";

/** Client-side redirect from an unprefixed URL to /{lang}{suffix}, keeping the query string (e.g. ?src=qr). */
export function LocaleRedirect({ suffix }: { suffix: string }) {
  const navigate = useNavigate();
  const { searchStr } = useLocation();
  useEffect(() => {
    const lang = detectLocale(readSavedLocale(), navigator.languages ?? [navigator.language]);
    void navigate({ href: buildLocaleHref(lang, suffix, searchStr), replace: true });
  }, [navigate, suffix, searchStr]);
  return <div className="shimmer-bg min-h-dvh" aria-busy="true" />;
}

export function buildLocaleHref(lang: string, suffix: string, searchStr: string): string {
  return `/${lang}${suffix}${searchStr}`;
}
