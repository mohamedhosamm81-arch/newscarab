import { createFileRoute, Outlet } from "@tanstack/react-router";
import { fontHref } from "@/features/i18n/registry";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin | New Scarab" },
      { name: "description", content: "New Scarab administration." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Admin | New Scarab" },
      { property: "og:description", content: "New Scarab administration." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "stylesheet", href: fontHref("en") }],
  }),
  component: () => (
    <div className="shimmer-bg min-h-dvh" lang="en" dir="ltr">
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  ),
});
