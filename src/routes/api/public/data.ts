import { createFileRoute } from "@tanstack/react-router";
import { localeSchema } from "@/features/shared/schemas";
import { loadDictionary } from "@/features/i18n/dictionary";
import { loadWithFallback } from "@/features/shared/public-data";
import { LIMITS } from "@/features/shared/schemas";
import { isLocale } from "@/features/i18n/registry";

export const Route = createFileRoute("/api/public/data")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const locale = localeSchema.safeParse(
          new URL(request.url).searchParams.get("locale") ?? "en",
        );
        if (!locale.success || !isLocale(locale.data))
          return Response.json({ error: "invalid locale" }, { status: 400 });
        const { readPublicSnapshot } = await import("@/features/shared/traffic.server");
        const dict = await loadDictionary(locale.data);
        const data = await loadWithFallback(
          () => readPublicSnapshot(locale.data),
          dict,
          LIMITS.dataTimeoutMs,
        );
        return Response.json(data, {
          headers: {
            "Cache-Control":
              data.source === "db"
                ? "public, max-age=60, s-maxage=60, stale-while-revalidate=120"
                : "no-store",
          },
        });
      },
    },
  },
});
