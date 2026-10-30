import { Ltr } from "@/components/brand";
import type { Department } from "@/data/seed";
import type { PublicStaff } from "@/features/shared/public-data";
import { useI18n } from "@/features/i18n/context";
import { mailtoHref, telHref } from "@/lib/contact";

const TITLE_KEY = {
  management: null,
  accounting: "title.accountant",
  cashier: "title.cashier",
  sales: "title.sales",
  delivery: "title.delivery",
} as const satisfies Record<Department, string | null>;

export function StaffCard({ member }: { member: PublicStaff }) {
  const { t } = useI18n();
  const mail = mailtoHref(member.email);
  const tel = member.phone ? telHref(member.phone) : null;
  const titleKey = TITLE_KEY[member.department];
  const title = member.title ?? (titleKey ? t(titleKey) : null);
  return (
    <li className="border border-border bg-card/60 p-4">
      <p className="font-display text-base tracking-wider text-foreground" lang="en">
        {member.name}
      </p>
      {title && (
        <p className="mt-1 text-xs tracking-[0.2em] text-muted-foreground uppercase">{title}</p>
      )}
      {member.phone && (
        <p className="mt-2 text-sm text-gold-soft">
          <Ltr>{member.phone}</Ltr>
        </p>
      )}
      {mail && !tel && (
        <p className="mt-1 text-xs break-all text-muted-foreground">
          <a
            href={mail}
            className="hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
          >
            <Ltr>{member.email}</Ltr>
          </a>
        </p>
      )}
      {(mail || tel) && (
        <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-2">
          {tel && (
            <a
              href={tel}
              className="btn-gold btn-gold-sm"
              aria-label={t("action.callName", { name: member.name })}
            >
              {t("action.call")}
            </a>
          )}
          {mail && (
            <a
              href={mail}
              className="btn-gold btn-gold-sm"
              aria-label={t("action.emailName", { name: member.name })}
            >
              {t("action.email")}
            </a>
          )}
        </div>
      )}
    </li>
  );
}
