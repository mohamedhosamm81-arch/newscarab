import { LOCALES } from "@/features/i18n/registry";
import { siteUrl } from "./site-config";
const xml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c] ?? c,
  );
export function sitemapXml(
  origin: string,
  branchSlugs: readonly string[],
  enabled: readonly string[],
) {
  const locales = LOCALES.filter((l) => enabled.includes(l.code));
  const suffixes = [
    "",
    ...branchSlugs.filter((s) => /^[a-z0-9-]{1,40}$/.test(s)).map((s) => `/branch/${s}`),
  ];
  const entries = suffixes
    .flatMap((suffix) =>
      locales.map((locale) => {
        const alternates = locales
          .map(
            (l) =>
              `<xhtml:link rel="alternate" hreflang="${l.code}" href="${xml(siteUrl(`/${l.code}${suffix}`, origin))}"/>`,
          )
          .join("");
        return `<url><loc>${xml(siteUrl(`/${locale.code}${suffix}`, origin))}</loc>${alternates}<xhtml:link rel="alternate" hreflang="x-default" href="${xml(siteUrl(suffix ? `/en${suffix}` : "/", origin))}"/></url>`;
      }),
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries}\n</urlset>`;
}
export function robotsText(origin: string) {
  return `User-agent: *\nDisallow: /admin\nDisallow: /reset-password\nAllow: /\nSitemap: ${siteUrl("/sitemap.xml", origin)}\n`;
}
