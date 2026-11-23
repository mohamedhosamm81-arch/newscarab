import { createFileRoute, Link } from "@tanstack/react-router";
import { usePublicData } from "@/features/shared/usePublicData";
import { Ltr, SectionHeading } from "@/components/brand";
import logoWebp from "@/assets/newscarab-logo.webp";
import {
  BG_SIZES,
  BG_SRCSET,
  bgPreloadLink,
  branchBackground,
  HOME_BACKGROUND_BRANCH,
} from "@/features/branch/branchBackground";
import { BrandIcon } from "@/components/icons";
import { useI18n } from "@/features/i18n/context";
import { mailtoHref, safeExternalUrl } from "@/lib/contact";
import { publicPageLinks, siteUrl } from "@/lib/site-config";

export const Route = createFileRoute("/$lang/")({
  head: ({ params }) => ({
    meta: [
      { title: "New Scarab Jewellery | Branches & Contacts" },
      { name: "description", content: "Find New Scarab Jewellery branches and contact our team." },
      { property: "og:title", content: "New Scarab Jewellery | Branches & Contacts" },
      {
        property: "og:description",
        content: "Find New Scarab Jewellery branches and contact our team.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: siteUrl(`/${params.lang}`) },
    ],
    links: [bgPreloadLink, ...publicPageLinks(params.lang)],
  }),
  component: Home,
});

function Home() {
  const { t, locale } = useI18n();
  const data = usePublicData();
  const companyMail = mailtoHref(data.companyEmail);
  const homeBg = branchBackground(HOME_BACKGROUND_BRANCH);
  return (
    <>
      {homeBg && (
        <img
          src={homeBg}
          alt=""
          aria-hidden="true"
          srcSet={BG_SRCSET}
          sizes={BG_SIZES}
          decoding="async"
          fetchPriority="high"
          className="fixed inset-0 z-0 h-full w-full object-cover"
        />
      )}
      <div aria-hidden="true" className="branch-bg-veil fixed inset-0 z-0" />
      <div className="relative z-10">
        <h1 className="sr-only">{t("meta.title")}</h1>
        <div className="logo-frame mx-auto mb-10">
          <img
            src={logoWebp}
            alt="New Scarab Jewellery"
            width={480}
            height={352}
            fetchPriority="high"
            className="block h-auto w-full"
          />
        </div>
        <ul className="flex flex-col gap-3">
          {data.branches.map((b) => (
            <li key={b.slug}>
              {b.comingSoon ? (
                <span aria-disabled="true" className="btn-gold flex-col gap-1">
                  {b.name}
                  <span className="text-[0.65rem] tracking-[0.25em] opacity-90">
                    {t("branches.comingSoon")}
                  </span>
                </span>
              ) : (
                <Link
                  to="/$lang/branch/$slug"
                  params={{ lang: locale, slug: b.slug }}
                  search={(s) => s}
                  className="btn-gold"
                >
                  {b.name}
                </Link>
              )}
            </li>
          ))}
        </ul>

        <SectionHeading>{t("links.heading")}</SectionHeading>
        <nav aria-label={t("links.heading")} className="flex flex-col gap-3">
          {data.links.map((link) => {
            const href = safeExternalUrl(link.url);
            if (!href) return null;
            return (
              <a
                key={link.id}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
              >
                <BrandIcon name={link.icon} />
                <span lang={link.translated ? undefined : "en"}>{link.label}</span>
              </a>
            );
          })}
          {companyMail && (
            <a href={companyMail} className="btn-gold flex-col gap-1">
              <span className="flex items-center gap-3">
                <BrandIcon name="mail" />
                {data.companyEmailLabel}
              </span>
              <span className="text-[0.7rem] tracking-normal normal-case opacity-80">
                <Ltr>{data.companyEmail}</Ltr>
              </span>
            </a>
          )}
        </nav>
      </div>
    </>
  );
}
