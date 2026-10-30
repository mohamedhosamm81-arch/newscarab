import { createFileRoute } from "@tanstack/react-router";
import { LocaleRedirect } from "@/features/i18n/LocaleRedirect";
import { siteUrl } from "@/lib/site-config";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "New Scarab | Luxury Egyptian Jewellery" },
      {
        name: "description",
        content:
          "Official links, branches and direct contacts of New Scarab, luxury Egyptian jewellery in Luxor.",
      },
      { property: "og:title", content: "New Scarab | Luxury Egyptian Jewellery" },
      {
        property: "og:description",
        content:
          "Official links, branches and direct contacts of New Scarab, luxury Egyptian jewellery in Luxor.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: siteUrl("/") },
    ],
    links: [{ rel: "canonical", href: siteUrl("/") }],
  }),
  component: () => <LocaleRedirect suffix="" />,
});
