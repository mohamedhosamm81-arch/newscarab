import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { withSecurityHeaders } from "./lib/security-headers";
import { robotsText, sitemapXml } from "./lib/search-documents";
import { boundedRequest, SERVER_FUNCTION_BODY_MAX } from "./lib/request-body";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith("/_serverFn/") && request.method === "POST") {
        const bounded = await boundedRequest(request, SERVER_FUNCTION_BODY_MAX);
        if (!bounded) return withSecurityHeaders(new Response(null, { status: 413 }), url.pathname);
        request = bounded;
      }
      if (url.pathname === "/robots.txt" || url.pathname === "/sitemap.xml") {
        if (request.method !== "GET" && request.method !== "HEAD")
          return withSecurityHeaders(
            new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } }),
            url.pathname,
          );
        let body: string;
        if (url.pathname === "/robots.txt") body = robotsText(url.origin);
        else {
          const { readPublicSnapshot } = await import("./features/shared/traffic.server");
          const { loadWithFallback } = await import("./features/shared/public-data");
          const { default: dict } = await import("./locales/en/common.json");
          const data = await loadWithFallback(() => readPublicSnapshot("en"), dict, 3000);
          body = sitemapXml(
            url.origin,
            data.branches.filter((b) => !b.comingSoon).map((b) => b.slug),
            data.enabledLocales,
          );
        }
        return withSecurityHeaders(
          new Response(request.method === "HEAD" ? null : body, {
            headers: {
              "Content-Type": url.pathname.endsWith(".xml")
                ? "application/xml; charset=utf-8"
                : "text/plain; charset=utf-8",
              "Cache-Control": "public, max-age=60, s-maxage=60",
            },
          }),
          url.pathname,
        );
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const secured = withSecurityHeaders(
        await normalizeCatastrophicSsrResponse(response),
        url.pathname,
      );
      if (
        /^\/assets\/[^/]+-[a-zA-Z0-9_-]{8,}\./.test(new URL(request.url).pathname) &&
        secured.ok
      ) {
        secured.headers.set("Cache-Control", "public, max-age=31536000, immutable");
      }
      return secured;
    } catch (error) {
      console.error(error);
      return withSecurityHeaders(
        new Response(renderErrorPage(), {
          status: 500,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
        url.pathname,
      );
    }
  },
};
