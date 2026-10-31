import { Ltr, SectionHeading } from "@/components/brand";
import { BrandIcon } from "@/components/icons";
import { useI18n } from "@/features/i18n/context";
import { DEVELOPER_RECIPIENT } from "@/features/feedback/recipient";
import { mailtoHref } from "@/lib/contact";
import { EmailAction } from "./EmailAction";

/**
 * The developer contact shown inside the team area.
 * It is not a stored staff record: shop staff data stays exactly as published.
 */
export function DeveloperSection() {
  const { t } = useI18n();
  const mail = mailtoHref(DEVELOPER_RECIPIENT.email);
  return (
    <section aria-labelledby="dept-developer">
      <SectionHeading id="dept-developer">{t("dept.developer")}</SectionHeading>
      <ul className="flex flex-col gap-3">
        <li className="border border-border bg-card/80 p-4">
          <p className="font-display text-base tracking-wider text-foreground" lang="en">
            {DEVELOPER_RECIPIENT.name}
          </p>
          <p className="mt-1 text-xs tracking-[0.2em] text-muted-foreground uppercase">
            {t("title.developer")}
          </p>
          <p className="mt-1 text-xs break-all text-muted-foreground">
            {mail ? (
              <EmailAction
                email={DEVELOPER_RECIPIENT.email}
                name={DEVELOPER_RECIPIENT.name}
                addressOnly
                className="h-auto max-w-full whitespace-normal p-0 text-xs text-muted-foreground hover:text-gold"
              >
                <Ltr>{DEVELOPER_RECIPIENT.email}</Ltr>
              </EmailAction>
            ) : (
              <Ltr>{DEVELOPER_RECIPIENT.email}</Ltr>
            )}
          </p>
          {mail && (
            <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-2">
              <EmailAction
                email={DEVELOPER_RECIPIENT.email}
                name={DEVELOPER_RECIPIENT.name}
                className="btn-gold btn-gold-sm"
              >
                <BrandIcon name="mail" />
                {t("action.email")}
              </EmailAction>
            </div>
          )}
        </li>
      </ul>
    </section>
  );
}
