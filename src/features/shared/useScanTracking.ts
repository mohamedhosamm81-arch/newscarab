import { useEffect } from "react";
import { recordScan } from "./public.functions";

const SESSION_KEY = "ns.scan";

/** Counts one visit per browser session; no cookies, no personal data. */
export function useScanTracking(locale: string) {
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) return;
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const slug = /\/branch\/([a-z0-9-]+)/.exec(window.location.pathname)?.[1];
    void recordScan({
      data: {
        path: window.location.pathname.slice(0, 200),
        source: params.get("src") === "qr" ? "qr" : "direct",
        language: locale,
        branchSlug: slug,
      },
    }).catch(() => undefined);
  }, [locale]);
}
