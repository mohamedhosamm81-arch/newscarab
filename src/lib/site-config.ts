import { LOCALES } from "@/features/i18n/registry";

/** Set VITE_SITE_URL once to the verified public HTTPS origin; blank keeps previews relative. */
export function normalizeSiteOrigin(value: string): string {
  if (!value.trim()) return "";
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error("Site address must be an HTTPS origin without a path or credentials.");
  return url.origin;
}
export const SITE_ORIGIN = normalizeSiteOrigin(import.meta.env["VITE_SITE_URL"] ?? "");
export function siteUrl(path: string, fallbackOrigin = ""): string {
  if (!path.startsWith("/") || path.startsWith("//"))
    throw new Error("Expected a local site path.");
  return `${SITE_ORIGIN || fallbackOrigin}${path}`;
}
export function publicPageLinks(locale: string, suffix = "") {
  return [
    { rel: "canonical", href: siteUrl(`/${locale}${suffix}`) },
    ...LOCALES.map((l) => ({
      rel: "alternate",
      hrefLang: l.code,
      href: siteUrl(`/${l.code}${suffix}`),
    })),
    { rel: "alternate", hrefLang: "x-default", href: siteUrl(suffix ? `/en${suffix}` : "/") },
  ];
}
export function qrTarget(base: string, path: string): string {
  const origin = normalizeSiteOrigin(base);
  if (!origin || !["/", "/luxor"].includes(path))
    throw new Error("Choose a public, unprefixed QR destination.");
  const url = new URL(path, origin);
  url.searchParams.set("src", "qr");
  return url.toString();
}
