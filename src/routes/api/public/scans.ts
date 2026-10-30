import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/scans")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (request.headers.get("origin") !== new URL(request.url).origin)
          return new Response(null, { status: 403 });
        const body = await request.text();
        if (body.length > 2048) return new Response(null, { status: 413 });
        try {
          // The helper below owns validation, hashed limits and the privileged write.
          const { writeScan } = await import("@/features/shared/scan.server");
          await writeScan(JSON.parse(body), request);
          return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
        } catch {
          return new Response(null, { status: 400 });
        }
      },
    },
  },
});
