import { useState } from "react";
import { Ltr } from "@/components/brand";
import { BrandIcon } from "@/components/icons";
import { useI18n } from "@/features/i18n/context";
import { selectableEmailRecipients } from "@/features/feedback/recipient";
import { mailtoHref } from "@/lib/contact";
import { EmailAction } from "./EmailAction";

export function EmailRecipientSelect({
  contacts,
}: {
  contacts: { name: string; email: string | null }[];
}) {
  const { t } = useI18n();
  const recipients = selectableEmailRecipients(contacts);
  const [selected, setSelected] = useState("");
  const recipient = recipients.find((contact) => contact.email === selected) ?? recipients[0];
  const href = mailtoHref(recipient?.email);

  return (
    <div className="mt-6 flex flex-col gap-3 border border-border bg-card/80 p-4">
      <label htmlFor="email-recipient" className="text-sm text-gold">
        {t("branch.emailLabel")}
      </label>
      <select
        id="email-recipient"
        className="w-full min-w-0 border border-border bg-background px-3 py-3 text-base text-foreground focus:border-gold focus:outline-none"
        value={recipient?.email ?? ""}
        onChange={(event) => setSelected(event.target.value)}
      >
        {recipients.map((contact) => (
          <option key={contact.email} value={contact.email}>
            {contact.name}
          </option>
        ))}
      </select>
      {href && recipient && (
        <EmailAction
          email={recipient.email}
          name={recipient.name}
          className="btn-gold h-auto flex-col gap-1"
        >
          <span className="flex items-center gap-3">
            <BrandIcon name="mail" />
            {t("action.email")}
          </span>
          <span className="max-w-full text-xs break-all tracking-normal normal-case opacity-80">
            <Ltr>{recipient.email}</Ltr>
          </span>
        </EmailAction>
      )}
    </div>
  );
}
