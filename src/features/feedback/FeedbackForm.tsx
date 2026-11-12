import { useEffect, useState } from "react";
import { PICK_EVENT, addRecipient } from "./pickRecipient";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { SectionHeading } from "@/components/brand";
import { useI18n } from "@/features/i18n/context";
import type { TKey } from "@/features/i18n/registry";
import { submitFeedback } from "@/features/shared/public.functions";
import {
  FEEDBACK_CATEGORIES,
  feedbackSchema,
  LIMITS,
  type FeedbackInput,
} from "@/features/shared/schemas";
import type { PublicStaff } from "@/features/shared/public-data";
import { StarRating } from "./StarRating";
import { getVisitorId } from "@/features/shared/visitor";

const field =
  "w-full border border-border bg-background/80 px-3 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-gold focus:outline-none";

export function FeedbackForm({ branchSlug, staff }: { branchSlug: string; staff: PublicStaff[] }) {
  const { t, locale } = useI18n();
  const send = useServerFn(submitFeedback);
  const [done, setDone] = useState(false);
  const form = useForm<FeedbackInput>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      branchSlug,
      language: locale,
      rating: 0,
      name: "",
      message: "",
      contact: "",
      staffId: "",
      staffIds: [],
      website: "",
    },
  });
  const mutation = useMutation({
    mutationFn: (data: FeedbackInput) => send({ data: { ...data, visitorId: getVisitorId() } }),
    onSuccess: (r) => r.ok && setDone(true),
  });
  const err = (k: keyof FeedbackInput) => {
    const m = form.formState.errors[k]?.message;
    return m ? (
      <p className="mt-1 text-sm text-destructive">
        {t(m.startsWith("error.") ? (m as TKey) : "error.invalid")}
      </p>
    ) : null;
  };
  const serverError =
    mutation.data && !mutation.data.ok
      ? mutation.data.code === "rate_limited"
        ? "feedback.error.rate"
        : "feedback.error.server"
      : mutation.isError
        ? "feedback.error.server"
        : null;
  const withIds = staff.filter((s) => s.id);
  useEffect(() => {
    const onPick = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setDone(false);
      form.setValue("staffIds", addRecipient(form.getValues("staffIds") ?? [], id));
    };
    window.addEventListener(PICK_EVENT, onPick);
    return () => window.removeEventListener(PICK_EVENT, onPick);
  }, [form]);

  return (
    <section aria-labelledby="feedback-heading">
      <SectionHeading id="feedback-heading">{t("feedback.heading")}</SectionHeading>
      <div aria-live="polite">
        {done ? (
          <div className="fade-up border border-border bg-card/80 p-6 text-center">
            <p className="font-display text-xl text-gold">{t("feedback.thanks")}</p>
            <p className="mt-2 text-sm text-muted-foreground">{t("feedback.thanksBody")}</p>
            <button
              type="button"
              className="btn-gold btn-gold-sm mt-5"
              onClick={() => {
                form.reset();
                mutation.reset();
                setDone(false);
              }}
            >
              {t("feedback.again")}
            </button>
          </div>
        ) : (
          <form
            noValidate
            className="flex flex-col gap-5"
            onSubmit={form.handleSubmit(
              (d) => mutation.mutate(d),
              (errors) => {
                const target = errors.name ? "fb-name" : errors.rating ? "fb-rating" : null;
                if (target) {
                  const el = document.getElementById(target);
                  el?.scrollIntoView({ behavior: "smooth", block: "center" });
                  el?.querySelector<HTMLElement>("button, input")?.focus({ preventScroll: true });
                }
              },
            )}
          >
            <p className="text-center text-sm text-muted-foreground">{t("feedback.intro")}</p>
            <fieldset id="fb-rating" className="scroll-mt-24">
              <legend className="mb-2 text-xs tracking-[0.2em] text-gold uppercase">
                {t("feedback.rating")}
              </legend>
              <Controller
                control={form.control}
                name="rating"
                render={({ field: f }) => <StarRating value={f.value} onChange={f.onChange} />}
              />
              {err("rating")}
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-xs tracking-[0.2em] text-gold uppercase">
                {t("feedback.category")}
              </legend>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-2">
                {FEEDBACK_CATEGORIES.map((c) => (
                  <label
                    key={c}
                    className="btn-gold btn-gold-sm cursor-pointer has-[:checked]:bg-gold has-[:checked]:text-primary-foreground has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold"
                  >
                    <input
                      type="radio"
                      value={c}
                      className="sr-only"
                      {...form.register("category")}
                    />
                    {t(`feedback.cat.${c}`)}
                  </label>
                ))}
              </div>
              {err("category")}
            </fieldset>
            <div>
              <label
                htmlFor="fb-name"
                className="mb-2 block text-xs tracking-[0.2em] text-gold uppercase"
              >
                {t("feedback.name")}
              </label>
              <input
                id="fb-name"
                autoComplete="name"
                maxLength={80}
                placeholder={t("feedback.namePlaceholder")}
                className={field}
                {...form.register("name")}
              />
              {err("name")}
            </div>
            <div>
              <label
                htmlFor="fb-message"
                className="mb-2 block text-xs tracking-[0.2em] text-gold uppercase"
              >
                {t("feedback.message")}
              </label>
              <textarea
                id="fb-message"
                rows={4}
                maxLength={LIMITS.messageMax}
                placeholder={t("feedback.messagePlaceholder")}
                className={field}
                {...form.register("message")}
              />
              {err("message")}
            </div>
            <div>
              <label
                htmlFor="fb-contact"
                className="mb-2 block text-xs tracking-[0.2em] text-gold uppercase"
              >
                {t("feedback.contact")}{" "}
                <span className="normal-case tracking-normal text-muted-foreground">
                  ({t("common.optional")})
                </span>
              </label>
              <input
                id="fb-contact"
                dir="ltr"
                autoComplete="email"
                maxLength={LIMITS.contactMax}
                placeholder={t("feedback.contactPlaceholder")}
                className={field}
                {...form.register("contact")}
              />
              {err("contact")}
            </div>
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <input tabIndex={-1} autoComplete="off" {...form.register("website")} />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">{t("feedback.privacy")}</p>
            {serverError && (
              <p role="alert" className="text-sm text-destructive">
                {t(serverError)}
              </p>
            )}
            <button type="submit" className="btn-gold" disabled={mutation.isPending}>
              {mutation.isPending ? t("feedback.sending") : t("feedback.submit")}
            </button>
            {withIds.length > 0 && (
              <div>
                <p
                  id="fb-staff-label"
                  className="mb-2 block text-xs tracking-[0.2em] text-gold uppercase"
                >
                  {t("feedback.staff")}{" "}
                  <span className="normal-case tracking-normal text-muted-foreground">
                    ({t("common.optional")})
                  </span>
                </p>
                <p className="mb-2 text-xs text-muted-foreground">{t("feedback.staffMulti")}</p>
                <Controller
                  control={form.control}
                  name="staffIds"
                  render={({ field: f }) => {
                    const ids = f.value ?? [];
                    return (
                      <div
                        id="fb-staff"
                        role="group"
                        aria-labelledby="fb-staff-label"
                        className="flex flex-col gap-2"
                      >
                        {withIds.map((s) => {
                          const id = s.id ?? "";
                          return (
                            <label
                              key={id}
                              className="flex cursor-pointer items-center gap-3 border border-border bg-background/80 px-3 py-2 text-sm has-[:checked]:border-gold"
                            >
                              <input
                                type="checkbox"
                                className="size-4 accent-gold"
                                checked={ids.includes(id)}
                                onChange={(e) =>
                                  f.onChange(
                                    e.target.checked
                                      ? addRecipient(ids, id)
                                      : ids.filter((x) => x !== id),
                                  )
                                }
                              />
                              <span lang="en">{s.name}</span>
                              <span className="ms-auto text-xs text-muted-foreground">
                                {t(`dept.${s.department}`)}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    );
                  }}
                />
              </div>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
