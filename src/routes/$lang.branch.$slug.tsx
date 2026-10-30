import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Ltr, SectionHeading } from "@/components/brand";
import { BackArrow, BrandIcon } from "@/components/icons";
import { BRANCHES, DEPARTMENTS, LUXOR_STAFF, groupStaff } from "@/data/seed";
import { StaffCard } from "@/features/branch/StaffCard";
import { useI18n } from "@/features/i18n/context";
import { LanguageSwitcher } from "@/features/i18n/LanguageSwitcher";
import { mailtoHref } from "@/lib/contact";

export const Route = createFileRoute("/$lang/branch/$slug")({
  loader: ({ params }) => {
    const branch = BRANCHES.find((b) => b.slug === params.slug && b.isActive && !b.comingSoon);
    if (!branch) throw notFound();
    return { branch };
  },
  component: BranchPage,
});

function BranchPage() {
  const { branch } = Route.useLoaderData();
  const { t, locale } = useI18n();
  const groups = groupStaff(LUXOR_STAFF);
  const mail = mailtoHref(branch.email);
  return (
    <>
      <Link to="/$lang" params={{ lang: locale }} search={(s) => s} className="btn-gold btn-gold-sm">
        <BackArrow />
        {t("branch.back")}
      </Link>
      <header className="fade-up mt-10 text-center">
        <h1 className="text-gold-gradient text-3xl tracking-[0.15em] uppercase">{t(branch.nameKey)}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          <span aria-hidden="true">📍 </span>
          {t("branch.luxorAddress")}
        </p>
      </header>
      {mail && branch.email && (
        <a href={mail} className="btn-gold mt-6 flex-col gap-1">
          <span className="flex items-center gap-3">
            <BrandIcon name="mail" />
            {t("branch.emailLabel")}
          </span>
          <span className="text-[0.7rem] tracking-normal normal-case opacity-80">
            <Ltr>{branch.email}</Ltr>
          </span>
        </a>
      )}
      {DEPARTMENTS.map((dept) => (
        <section key={dept} aria-labelledby={`dept-${dept}`}>
          <SectionHeading id={`dept-${dept}`}>{t(`dept.${dept}`)}</SectionHeading>
          <ul className="flex flex-col gap-3">
            {groups[dept].map((m) => (
              <StaffCard key={m.name} member={m} />
            ))}
          </ul>
        </section>
      ))}
      <LanguageSwitcher />
    </>
  );
}
