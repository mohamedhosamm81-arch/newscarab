import { createFileRoute, notFound, Outlet, redirect } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { readLastPublicData, saveLastPublicData } from "@/features/shared/public-cache";
import { I18nProvider } from "@/features/i18n/context";
import { loadDictionary } from "@/features/i18n/dictionary";
import { LOCALES, fontHref, getLocale, isLocale } from "@/features/i18n/registry";
import { buildFallback, loadWithFallback, type PublicData } from "@/features/shared/public-data";
import { getPublicData } from "@/features/shared/public.functions";
import { LIMITS } from "@/features/shared/schemas";
import { useScanTracking } from "@/features/shared/useScanTracking";

const SITE = "https://www.newscarab.com";

export const Route = createFileRoute("/$lang")({
  loader: async ({ params, context, location }) => {
    if (!isLocale(params.lang)) throw notFound();
    const locale = params.lang;
    const dict = await loadDictionary(locale);
    const last = typeof window === "undefined" ? null : readLastPublicData(locale);
    if (last)
      context.queryClient.setQueryData(["public-data", locale], last.data, {
        updatedAt: last.updatedAt,
      });
    if (last) {
      void context.queryClient
        .fetchQuery({
          queryKey: ["public-data", locale],
          queryFn: async () => {
            const fresh = await getPublicData({ data: { locale } });
            if (!fresh) return last.data;
            saveLastPublicData(locale, fresh);
            return fresh;
          },
          staleTime: LIMITS.publicCacheMs,
        })
        .catch(() => undefined);
    }
    const data: PublicData =
      last?.data ??
      (await context.queryClient.fetchQuery({
        queryKey: ["public-data", locale],
        queryFn: () =>
          loadWithFallback(() => getPublicData({ data: { locale } }), dict, LIMITS.dataTimeoutMs),
        staleTime: 60_000,
      })) ??
      buildFallback(dict);
    if (
      locale !== "en" &&
      data.enabledLocales.length > 0 &&
      !data.enabledLocales.includes(locale)
    ) {
      throw redirect({ href: location.href.replace(`/${locale}`, "/en"), replace: true });
    }
    return { locale, dict, data };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData)
      return { meta: [{ title: "New Scarab" }, { name: "robots", content: "noindex" }] };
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
  const { locale, dict, data: loadedData } = Route.useLoaderData();
  const queryClient = useQueryClient();
  useQuery({
    queryKey: ["public-data", locale],
    queryFn: () =>
      loadWithFallback(() => getPublicData({ data: { locale } }), dict, LIMITS.dataTimeoutMs),
    staleTime: LIMITS.publicCacheMs,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  useEffect(() => {
    const last = readLastPublicData(locale);
    if (loadedData.source === "fallback" && last)
      queryClient.setQueryData(["public-data", locale], last.data);
    else saveLastPublicData(locale, loadedData);
  }, [locale, loadedData, queryClient]);
  const dir = getLocale(locale).dir;
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);
  useScanTracking(locale);
  return (
    <I18nProvider locale={locale} dict={dict}>
      <div className="shimmer-bg min-h-dvh" dir={dir} lang={locale}>
        <main className="page-shell">
          <Outlet />
        </main>
      </div>
    </I18nProvider>
  );
}
