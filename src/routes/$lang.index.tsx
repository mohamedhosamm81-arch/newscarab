import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { Ltr, SectionHeading, Wordmark } from "@/components/brand";
import { BrandIcon } from "@/components/icons";
import { useI18n } from "@/features/i18n/context";
import { LanguageSwitcher } from "@/features/i18n/LanguageSwitcher";
import { mailtoHref, safeExternalUrl } from "@/lib/contact";

const langRoute = getRouteApi("/$lang");

export const Route = createFileRoute("/$lang/")({
  component: Home,
});

function Home() {
  const { t, locale } = useI18n();
  const { data } = langRoute.useLoaderData();
  const companyMail = mailtoHref(data.companyEmail);
  return (
    <>
      <h1 className="sr-only">{t("meta.title")}</h1>
      <Wordmark subtitle={data.subtitle} />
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

      <SectionHeading>{t("branches.heading")}</SectionHeading>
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
      <LanguageSwitcher />
    </>
  );
}
