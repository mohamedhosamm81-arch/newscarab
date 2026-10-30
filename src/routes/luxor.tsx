import { createFileRoute } from "@tanstack/react-router";
import { LocaleRedirect } from "@/features/i18n/LocaleRedirect";
import { siteUrl } from "@/lib/site-config";

export const Route = createFileRoute("/luxor")({
  head: () => ({
    meta: [
      { title: "Luxor Branch | New Scarab" },
      {
        name: "description",
        content:
          "New Scarab Luxor branch: Karnak Street, in front of Four Seasons Hall. Staff directory and direct contacts.",
      },
      { property: "og:title", content: "Luxor Branch | New Scarab" },
      {
        property: "og:description",
        content: "New Scarab Luxor branch staff directory and direct contacts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: siteUrl("/luxor") },
    ],
    links: [{ rel: "canonical", href: siteUrl("/en/branch/luxor") }],
  }),
  component: () => <LocaleRedirect suffix="/branch/luxor" />,
});
