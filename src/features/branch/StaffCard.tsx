import { Ltr } from "@/components/brand";
import type { Department, StaffMember } from "@/data/seed";
import { useI18n } from "@/features/i18n/context";
import { mailtoHref, telHref } from "@/lib/contact";

const TITLE_KEY = {
  management: null,
  accounting: "title.accountant",
  cashier: "title.cashier",
  sales: "title.sales",
  delivery: "title.delivery",
} as const satisfies Record<Department, string | null>;

export function StaffCard({ member }: { member: StaffMember }) {
  const { t } = useI18n();
  const mail = mailtoHref(member.email);
  const tel = member.phone ? telHref(member.phone) : null;
  const titleKey = TITLE_KEY[member.department];
  return (
    <li className="border border-border bg-card/60 p-4">
      <p className="font-display text-base tracking-wider text-foreground" lang="en">
        {member.name}
      </p>
      {titleKey && <p className="mt-1 text-xs tracking-[0.2em] text-muted-foreground uppercase">{t(titleKey)}</p>}
      {member.phone && (
        <p className="mt-2 text-sm text-gold-soft">
          <Ltr>{member.phone}</Ltr>
        </p>
      )}
      {mail && !tel && (
        <p className="mt-1 text-xs break-all text-muted-foreground">
          <Ltr>{member.email}</Ltr>
        </p>
      )}
      {(mail || tel) && (
        <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-2">
          {tel && (
            <a href={tel} className="btn-gold btn-gold-sm" aria-label={t("action.callName", { name: member.name })}>
              {t("action.call")}
            </a>
          )}
          {mail && (
            <a href={mail} className="btn-gold btn-gold-sm" aria-label={t("action.emailName", { name: member.name })}>
              {t("action.email")}
            </a>
          )}
        </div>
      )}
    </li>
  );
}
