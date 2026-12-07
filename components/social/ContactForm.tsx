"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { initialContactState } from "@/lib/contact-form";
import { submitContactQuestion } from "@/utils/contact/actions";

/** Topics offered in the subject select — value is a message key suffix. */
const TOPICS = [
  "general",
  "buying",
  "selling",
  "account",
  "partnership",
  "report",
] as const;

export function ContactForm({
  defaultName = "",
  defaultEmail = "",
}: {
  defaultName?: string;
  defaultEmail?: string;
}) {
  const t = useTranslations("contact");
  const [state, formAction, isPending] = useActionState(
    submitContactQuestion,
    initialContactState
  );

  const errorClass = "mt-1 text-xs text-destructive";

  if (state.status === "success") {
    return (
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-6 sm:p-8">
        <span className="flex size-11 items-center justify-center rounded-full bg-brand/10 text-brand">
          <CheckCircle2 className="size-5" strokeWidth={1.75} />
        </span>
        <h3 className="type-subheading">{t("successTitle")}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t("successBody")}
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4 sm:gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="text-sm font-medium text-foreground"
          >
            {t("name")}
          </label>
          <input
            id="contact-name"
            name="name"
            required
            autoComplete="name"
            defaultValue={defaultName}
            aria-invalid={Boolean(state.fieldErrors?.name)}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors focus:border-foreground/25 focus:ring-2 focus:ring-ring/15 aria-invalid:border-destructive"
          />
          {state.fieldErrors?.name ? (
            <p className={errorClass}>{t(state.fieldErrors.name as "name")}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="text-sm font-medium text-foreground"
          >
            {t("email")}
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            inputMode="email"
            required
            autoComplete="email"
            defaultValue={defaultEmail}
            aria-invalid={Boolean(state.fieldErrors?.email)}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors focus:border-foreground/25 focus:ring-2 focus:ring-ring/15 aria-invalid:border-destructive"
          />
          {state.fieldErrors?.email ? (
            <p className={errorClass}>{t(state.fieldErrors.email as "email")}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="text-sm font-medium text-foreground"
        >
          {t("topic")}
        </label>
        <select
          id="contact-subject"
          name="subject"
          required
          defaultValue=""
          aria-invalid={Boolean(state.fieldErrors?.subject)}
          className="mt-1.5 h-11 w-full appearance-none rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors focus:border-foreground/25 focus:ring-2 focus:ring-ring/15 aria-invalid:border-destructive"
        >
          <option value="" disabled>
            {t("topicPlaceholder")}
          </option>
          {TOPICS.map((topic) => (
            <option key={topic} value={t(`topics.${topic}`)}>
              {t(`topics.${topic}`)}
            </option>
          ))}
        </select>
        {state.fieldErrors?.subject ? (
          <p className={errorClass}>{t(state.fieldErrors.subject as "topic")}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="contact-body"
          className="text-sm font-medium text-foreground"
        >
          {t("message")}
        </label>
        <textarea
          id="contact-body"
          name="body"
          required
          rows={5}
          placeholder={t("messagePlaceholder")}
          aria-invalid={Boolean(state.fieldErrors?.body)}
          className="mt-1.5 w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 text-sm leading-relaxed outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/25 focus:ring-2 focus:ring-ring/15 aria-invalid:border-destructive"
        />
        {state.fieldErrors?.body ? (
          <p className={errorClass}>{t(state.fieldErrors.body as "message")}</p>
        ) : null}
      </div>

      {state.status === "error" && !state.fieldErrors ? (
        <p className="text-sm text-destructive">{t(state.message as "failed")}</p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">{t("replyTime")}</p>
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="h-11 w-full rounded-full px-6 text-sm font-semibold sm:w-auto"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          {t("send")}
        </Button>
      </div>
      <p className={cn("sr-only")} aria-live="polite">
        {state.status === "error" ? t("failed") : ""}
      </p>
    </form>
  );
}
