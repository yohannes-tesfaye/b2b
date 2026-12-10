"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Mail, Phone } from "lucide-react";
import { SITE } from "@/lib/config/site";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { submitContact, type ContactFormState } from "@/utils/help/contact-action";
import { contactSchema } from "@/lib/validation/help";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import type { FormState } from "@/lib/validation/auth";

const initialState: ContactFormState = { status: "idle" };

export function ContactSection() {
  const t = useTranslations("help");
  const translate = t as unknown as (key: string) => string;
  const [state, formAction, isPending] = useActionState(submitContact, initialState);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  useActionFeedback(state as unknown as FormState);

  const errors = { ...state.fieldErrors, ...clientErrors };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const parsed = contactSchema.safeParse({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      topic: String(data.get("topic") ?? ""),
      message: String(data.get("message") ?? ""),
    });

    if (!parsed.success) {
      event.preventDefault();
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? "form");
        if (!next[field]) next[field] = translate(issue.message);
      }
      setClientErrors(next);
      toast.error(translate("contact.errors.formError"));
      return;
    }
    setClientErrors({});
  };

  return (
    <section id="contact" className="scroll-mt-24">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <h2 className="font-heading text-2xl font-semibold tracking-tight">
          {t("contact.title")}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("contact.subtitle")}</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <a
            href={`mailto:${SITE.email}`}
            className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3 text-sm transition-colors hover:bg-muted"
          >
            <Mail className="size-5 text-primary" aria-hidden="true" />
            <div>
              <p className="text-xs text-muted-foreground">{t("contact.emailLabel")}</p>
              <p className="font-medium">{SITE.email}</p>
            </div>
          </a>
          <a
            href={SITE.phoneHref}
            className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3 text-sm transition-colors hover:bg-muted"
          >
            <Phone className="size-5 text-primary" aria-hidden="true" />
            <div>
              <p className="text-xs text-muted-foreground">{t("contact.phoneLabel")}</p>
              <p className="font-medium">{SITE.phone}</p>
            </div>
          </a>
        </div>

        <form action={formAction} onSubmit={handleSubmit} className="mt-8 space-y-4">
          <h3 className="font-heading text-lg font-semibold">{t("contact.formTitle")}</h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="text-sm font-medium">
                {t("contact.name")}
              </label>
              <Input
                id="contact-name"
                name="name"
                placeholder={t("contact.namePlaceholder")}
                className="h-11 rounded-xl bg-muted/40"
              />
              {errors.name ? (
                <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
                  {errors.name}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="text-sm font-medium">
                {t("contact.email")}
              </label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                placeholder={t("contact.emailPlaceholder")}
                className="h-11 rounded-xl bg-muted/40"
              />
              {errors.email ? (
                <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
                  {errors.email}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-topic" className="text-sm font-medium">
              {t("contact.topic")}
            </label>
            <select
              id="contact-topic"
              name="topic"
              className="h-11 w-full rounded-xl border border-input bg-muted/40 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              defaultValue=""
            >
              <option value="" disabled>
                {t("contact.topic")}
              </option>
              <option value="account">{t("contact.topics.account")}</option>
              <option value="listing">{t("contact.topics.listing")}</option>
              <option value="billing">{t("contact.topics.billing")}</option>
              <option value="safety">{t("contact.topics.safety")}</option>
              <option value="other">{t("contact.topics.other")}</option>
            </select>
            {errors.topic ? (
              <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
                {errors.topic}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="text-sm font-medium">
              {t("contact.message")}
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              placeholder={t("contact.messagePlaceholder")}
              className="w-full rounded-xl border border-input bg-muted/40 px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            {errors.message ? (
              <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
                {errors.message}
              </p>
            ) : null}
          </div>

          <Button type="submit" disabled={isPending} className="h-11 rounded-xl">
            {isPending ? t("contact.sending") : t("contact.submit")}
          </Button>
        </form>
      </div>
    </section>
  );
}
