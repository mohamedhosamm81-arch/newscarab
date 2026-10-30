import { createFileRoute } from "@tanstack/react-router";
import { localeSchema } from "@/features/shared/schemas";

export const Route = createFileRoute("/api/public/data")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const locale = localeSchema.safeParse(
          new URL(request.url).searchParams.get("locale") ?? "en",
        );
        if (!locale.success) return Response.json({ error: "invalid locale" }, { status: 400 });
        const { readPublicSnapshot } = await import("@/features/shared/traffic.server");
        const data = await readPublicSnapshot(locale.data);
        if (!data)
          return Response.json(
            { error: "temporarily unavailable" },
            { status: 503, headers: { "Cache-Control": "no-store" } },
          );
        return Response.json(data, {
          headers: {
            "Cache-Control": "public, max-age=60, s-maxage=60, stale-while-revalidate=120",
          },
        });
      },
    },
  },
});
