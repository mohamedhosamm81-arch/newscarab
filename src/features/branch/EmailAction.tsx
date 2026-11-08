import type { ReactNode } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useI18n } from "@/features/i18n/context";
import { mailtoHref } from "@/lib/contact";
import { pickRecipient } from "@/features/feedback/pickRecipient";
import { useState } from "react";

/** Browser compose options do not depend on an installed mail handler. */
export function EmailAction({
  email,
  name,
  children,
  className,
  addressOnly = false,
  staffId,
}: {
  staffId?: string | null;
  email: string;
  name: string;
  children: ReactNode;
  className?: string;
  addressOnly?: boolean;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const mail = mailtoHref(email);
  if (!mail) return null;
  const recipient = encodeURIComponent(email);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className={className}
          aria-label={addressOnly ? email : t("action.emailName", { name })}
        >
          {children}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
        <DialogTitle>{t("action.emailName", { name })}</DialogTitle>
        <DialogDescription className="break-all" dir="ltr">
          {email}
        </DialogDescription>
        <div className="grid gap-3">
          {staffId ? (
            <Button
              variant="outline"
              className="btn-gold"
              onClick={() => {
                setOpen(false);
                setTimeout(() => pickRecipient(staffId), 350);
              }}
            >
              <Mail aria-hidden="true" />
              {t("action.email")}
            </Button>
          ) : (
            <Button asChild variant="outline" className="btn-gold">
              <a href={mail}>
                <Mail aria-hidden="true" />
                {t("action.email")}
              </a>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
