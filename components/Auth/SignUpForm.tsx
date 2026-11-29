"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "../ui/button";
import { Field, FieldLabel, FieldContent, FieldError, FieldSeparator } from "../ui/field";
import { Input } from "../ui/input";
import { Checkbox } from "../ui/checkbox";
import OAuthButtons from "./OAuthButtons";
import LocaleField from "../i18n/LocaleField";
import { signUp } from "@/utils/auth/sign-up-action";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import {
  initialFormState,
  signUpSchema,
  zodIssuesToFieldErrors,
  type Translate,
} from "@/lib/validation/auth";

function SignUpForm() {
  const t = useTranslations("auth");
  const translate = t as unknown as Translate;
  const [state, formAction, isPending] = useActionState(signUp, initialFormState);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  useActionFeedback(state);

  const errors = { ...state.fieldErrors, ...clientErrors };
  const fieldError = (name: string) =>
    errors[name] ? [{ message: errors[name] }] : undefined;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const parsed = signUpSchema.safeParse({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
      terms: data.get("terms") === "on",
    });

    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(zodIssuesToFieldErrors(parsed.error, translate));
      toast.error(translate("validation.formError"));
      return;
    }

    setClientErrors({});
  };

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="flex flex-col gap-5"
    >
      <LocaleField />
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-amber-600">
          {t("signUpStepLabel")}
        </p>
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("createFreeAccount")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("signUpSubtitle")}</p>
      </div>

      <Field className="gap-2" data-invalid={Boolean(errors.name)}>
        <FieldLabel htmlFor="name" className="text-sm font-medium">
          {t("name")}
        </FieldLabel>
        <FieldContent>
          <Input
            type="text"
            id="name"
            name="name"
            placeholder={t("namePlaceholder")}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            required
            className="h-11 rounded-xl focus-visible:!border-amber-500 focus-visible:!ring-amber-500/50"
          />
          <FieldError errors={fieldError("name")} />
        </FieldContent>
      </Field>

      <Field className="gap-2" data-invalid={Boolean(errors.email)}>
        <FieldLabel htmlFor="email" className="text-sm font-medium">
          {t("email")}
        </FieldLabel>
        <FieldContent>
          <Input
            type="email"
            id="email"
            name="email"
            placeholder={t("emailPlaceholder")}
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            required
            className="h-11 rounded-xl focus-visible:!border-amber-500 focus-visible:!ring-amber-500/50"
          />
          <FieldError errors={fieldError("email")} />
        </FieldContent>
      </Field>

      <Field className="gap-2" data-invalid={Boolean(errors.password)}>
        <FieldLabel htmlFor="password" className="text-sm font-medium">
          {t("password")}
        </FieldLabel>
        <FieldContent>
          <Input
            type="password"
            id="password"
            name="password"
            placeholder={t("createPasswordPlaceholder")}
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            required
            className="h-11 rounded-xl focus-visible:!border-amber-500 focus-visible:!ring-amber-500/50"
          />
          <FieldError errors={fieldError("password")} />
        </FieldContent>
      </Field>

      <FieldSeparator>{t("orContinueWith")}</FieldSeparator>
      <OAuthButtons />

      <Field className="gap-2" data-invalid={Boolean(errors.terms)}>
        <div className="flex items-start gap-3">
          <Checkbox
            id="terms"
            name="terms"
            value="on"
            aria-invalid={Boolean(errors.terms)}
            className="mt-1"
          />
          <FieldLabel
            htmlFor="terms"
            className="text-sm font-normal leading-relaxed"
          >
            {t("termsAgreementPrefix")}{" "}
            <Link
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {t("termsAndConditions")}
            </Link>{" "}
            {t("termsAnd")}{" "}
            <Link
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {t("privacyPolicy")}
            </Link>
          </FieldLabel>
        </div>
        <FieldError errors={fieldError("terms")} />
      </Field>

      <Button
        type="submit"
        disabled={isPending}
        className="h-11 w-full rounded-xl bg-amber-600 text-white hover:bg-amber-700 focus-visible:ring-amber-500/50"      >
        {isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            {t("signUp")}
          </>
        ) : (
          t("signUp")
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {t("haveAccount")}{" "}
        <Link
          href="/log-in"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          {t("logInLink")}
        </Link>
      </p>
    </form>
  );
}

export default SignUpForm;
