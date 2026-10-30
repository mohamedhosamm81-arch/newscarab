import { createFileRoute, Link } from "@tanstack/react-router";
import { Ltr, SectionHeading, Wordmark } from "@/components/brand";
import { BrandIcon } from "@/components/icons";
import { BRANCHES, COMPANY_EMAIL, LINKS } from "@/data/seed";
import { useI18n } from "@/features/i18n/context";
import { LanguageSwitcher } from "@/features/i18n/LanguageSwitcher";
import { mailtoHref, safeExternalUrl } from "@/lib/contact";

export const Route = createFileRoute("/$lang/")({
  component: Home,
});

function Home() {
  const { t, locale } = useI18n();
  const companyMail = mailtoHref(COMPANY_EMAIL);
  return (
    <>
      <h1 className="sr-only">{t("meta.title")}</h1>
      <Wordmark subtitle={t("brand.subtitle")} />
      <nav aria-label={t("links.heading")} className="flex flex-col gap-3">
        {LINKS.map((link) => {
          const href = safeExternalUrl(link.url);
          if (!href) return null;
          return (
            <a key={link.id} href={href} target="_blank" rel="noopener noreferrer" className="btn-gold">
              <BrandIcon name={link.icon} />
              <span lang={link.labelKey ? undefined : "en"}>{link.labelKey ? t(link.labelKey) : link.label}</span>
            </a>
          );
        })}
        {companyMail && (
          <a href={companyMail} className="btn-gold flex-col gap-1">
            <span className="flex items-center gap-3">
              <BrandIcon name="mail" />
              {t("links.companyEmail")}
            </span>
            <span className="text-[0.7rem] tracking-normal normal-case opacity-80">
              <Ltr>{COMPANY_EMAIL}</Ltr>
            </span>
          </a>
        )}
      </nav>

      <SectionHeading>{t("branches.heading")}</SectionHeading>
      <ul className="flex flex-col gap-3">
        {BRANCHES.filter((b) => b.isActive).map((b) => (
          <li key={b.slug}>
            {b.comingSoon ? (
              <span aria-disabled="true" className="btn-gold flex-col gap-1">
                {t(b.nameKey)}
                <span className="text-[0.65rem] tracking-[0.25em] opacity-90">{t("branches.comingSoon")}</span>
              </span>
            ) : (
              <Link to="/$lang/branch/$slug" params={{ lang: locale, slug: b.slug }} search={(s) => s} className="btn-gold">
                {t(b.nameKey)}
              </Link>
            )}
          </li>
        ))}
      </ul>
      <LanguageSwitcher />
    </>
  );
}
