import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { useEffect } from "react";
import { I18nProvider } from "@/features/i18n/context";
import { loadDictionary } from "@/features/i18n/dictionary";
import { LOCALES, fontHref, getLocale, isLocale } from "@/features/i18n/registry";

const SITE = "https://www.newscarab.com";

export const Route = createFileRoute("/$lang")({
  loader: async ({ params }) => {
    if (!isLocale(params.lang)) throw notFound();
    return { locale: params.lang, dict: await loadDictionary(params.lang) };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "New Scarab" }, { name: "robots", content: "noindex" }] };
    const { dict, locale } = loaderData;
    return {
      meta: [
        { title: dict["meta.title"] },
        { name: "description", content: dict["meta.description"] },
        { property: "og:title", content: dict["meta.title"] },
        { property: "og:description", content: dict["meta.description"] },
        { property: "og:url", content: SITE },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: locale },
        { name: "twitter:card", content: "summary" },
      ],
      links: [
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        { rel: "stylesheet", href: fontHref(locale) },
        { rel: "canonical", href: `${SITE}/${params.lang}` },
        ...LOCALES.map((l) => ({ rel: "alternate", hrefLang: l.code, href: `${SITE}/${l.code}` })),
        { rel: "alternate", hrefLang: "x-default", href: SITE },
      ],
    };
  },
  component: LangLayout,
});

function LangLayout() {
  const { locale, dict } = Route.useLoaderData();
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getLocale(locale).dir;
  }, [locale]);
  return (
    <I18nProvider locale={locale} dict={dict}>
      <div className="shimmer-bg min-h-dvh" dir={getLocale(locale).dir} lang={locale}>
        <main className="page-shell">
          <Outlet />
        </main>
      </div>
    </I18nProvider>
  );
}
