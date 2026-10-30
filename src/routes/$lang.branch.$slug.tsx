import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { usePublicData } from "@/features/shared/usePublicData";
import { Ltr, SectionHeading } from "@/components/brand";
import { BackArrow, BrandIcon } from "@/components/icons";
import { DEPARTMENTS } from "@/data/seed";
import { StaffCard } from "@/features/branch/StaffCard";
import { matchesStaff, StaffSearch } from "@/features/branch/StaffSearch";
import { useState } from "react";
import { FeedbackForm } from "@/features/feedback/FeedbackForm";
import { useI18n } from "@/features/i18n/context";
import { LanguageSwitcher } from "@/features/i18n/LanguageSwitcher";
import { mailtoHref } from "@/lib/contact";
import { publicPageLinks, siteUrl } from "@/lib/site-config";

export const Route = createFileRoute("/$lang/branch/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `New Scarab Jewellery | ${params.slug} Team` },
      {
        name: "description",
        content: `Contact the New Scarab ${params.slug} team and share your rating.`,
      },
      { property: "og:title", content: `New Scarab Jewellery | ${params.slug} Team` },
      {
        property: "og:description",
        content: `Contact the New Scarab ${params.slug} team and share your rating.`,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: siteUrl(`/${params.lang}/branch/${params.slug}`) },
    ],
    links: publicPageLinks(params.lang, `/branch/${params.slug}`),
  }),
  component: BranchPage,
});

function BranchPage() {
  const { slug } = Route.useParams();
  const data = usePublicData();
  const [query, setQuery] = useState("");
  const { t, locale } = useI18n();
  const branch = data.branches.find((b) => b.slug === slug && !b.comingSoon);
  if (!branch) throw notFound();
  const staff = data.staffByBranch[slug] ?? [];
  const mail = mailtoHref(branch.email);
  let shown = 0;
  return (
    <>
      <Link
        to="/$lang"
        params={{ lang: locale }}
        search={(s) => s}
        className="btn-gold btn-gold-sm"
      >
        <BackArrow />
        {t("branch.back")}
      </Link>
      <header className="fade-up mt-10 text-center">
        <h1 className="text-gold-gradient text-3xl tracking-[0.15em] uppercase">{branch.name}</h1>
        {branch.address && (
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            <span aria-hidden="true">📍 </span>
            {branch.address}
          </p>
        )}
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
      <StaffSearch value={query} onChange={setQuery} />
      {DEPARTMENTS.map((dept) => {
        const deptName = t(`dept.${dept}`);
        const members = staff.filter(
          (m) =>
            m.department === dept &&
            matchesStaff(query, [m.name, m.email, m.phone, m.title, deptName]),
        );
        shown += members.length;
        if (members.length === 0) return null;
        return (
          <section key={dept} aria-labelledby={`dept-${dept}`}>
            <SectionHeading id={`dept-${dept}`}>{t(`dept.${dept}`)}</SectionHeading>
            <ul className="flex flex-col gap-3">
              {members.map((m) => (
                <StaffCard key={m.id ?? m.name} member={m} />
              ))}
            </ul>
          </section>
        );
      })}
      {shown === 0 && (
        <p role="status" className="mt-8 text-center text-sm text-muted-foreground">
          {t("search.empty")}
        </p>
      )}
      <FeedbackForm branchSlug={slug} staff={staff} />
      <LanguageSwitcher />
    </>
  );
}
