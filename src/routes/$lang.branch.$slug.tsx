import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { usePublicData } from "@/features/shared/usePublicData";
import { SectionHeading } from "@/components/brand";
import { BackArrow } from "@/components/icons";
import { DEPARTMENTS } from "@/data/seed";
import { StaffCard } from "@/features/branch/StaffCard";
import { FeedbackForm } from "@/features/feedback/FeedbackForm";
import { useI18n } from "@/features/i18n/context";
import {
  BG_SIZES,
  BG_SRCSET,
  bgPreloadLink,
  branchBackground,
} from "@/features/branch/branchBackground";
import { branchMapsUrl } from "@/features/branch/branchMaps";
import { BranchLocation } from "@/features/branch/BranchLocation";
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
    links: [bgPreloadLink, ...publicPageLinks(params.lang, `/branch/${params.slug}`)],
  }),
  component: BranchPage,
});

function BranchPage() {
  const { slug } = Route.useParams();
  const data = usePublicData();
  const { t, locale } = useI18n();
  const branch = data.branches.find((b) => b.slug === slug && !b.comingSoon);
  if (!branch) throw notFound();
  const staff = data.staffByBranch[slug] ?? [];
  const bg = branchBackground(slug);
  const mapsUrl = branchMapsUrl(slug);
  return (
    <>
      {bg && (
        <>
          <img
            src={bg}
            alt=""
            aria-hidden="true"
            srcSet={BG_SRCSET}
            sizes={BG_SIZES}
            decoding="async"
            fetchPriority="high"
            className="fixed inset-0 z-0 h-full w-full object-cover"
          />
          <div aria-hidden="true" className="branch-bg-veil fixed inset-0 z-0" />
        </>
      )}
      <div className="relative z-10">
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
          {branch.address && mapsUrl && (
            <BranchLocation address={branch.address} mapsUrl={mapsUrl} />
          )}
        </header>
        {DEPARTMENTS.map((dept) => {
          const members = staff.filter((m) => m.department === dept);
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
        <FeedbackForm branchSlug={slug} staff={staff} />
      </div>
    </>
  );
}
