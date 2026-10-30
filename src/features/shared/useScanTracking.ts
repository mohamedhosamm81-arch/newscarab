import { useEffect } from "react";
import { getVisitorId } from "./visitor";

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
    const timer = setTimeout(() => {
      const body = JSON.stringify({
        visitorId: getVisitorId(),
        path: window.location.pathname.slice(0, 200),
        source: params.get("src") === "qr" ? "qr" : "direct",
        language: locale,
        branchSlug: slug,
      });
      const url = "/api/public/scans";
      if (!navigator.sendBeacon?.(url, new Blob([body], { type: "application/json" }))) {
        void fetch(url, {
          method: "POST",
          body,
          headers: { "Content-Type": "application/json" },
          keepalive: true,
        }).catch(() => undefined);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [locale]);
}
