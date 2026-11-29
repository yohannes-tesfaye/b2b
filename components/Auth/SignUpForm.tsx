"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Loader2, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Button } from "../ui/button";
import { Field, FieldLabel, FieldContent, FieldSeparator } from "../ui/field";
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
  const [showPassword, setShowPassword] = useState(false);

  useActionFeedback(state);

  const errors = { ...state.fieldErrors, ...clientErrors };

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
      const first = ["name", "email", "password", "terms"].find((field) =>
        parsed.error.issues.some((issue) => issue.path[0] === field)
      );
      if (first) {
        document.getElementById(first)?.focus();
      }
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

      <Field className="gap-2 group" data-invalid={Boolean(errors.name)}>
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
            className="h-12 rounded-2xl bg-muted/40 px-4 focus-visible:!border-amber-500 focus-visible:!ring-amber-500/50"
          />
          {errors.name ? (
            <p role="alert" className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {errors.name}
            </p>
          ) : null}
        </FieldContent>
      </Field>

      <Field className="gap-2 group" data-invalid={Boolean(errors.email)}>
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
            className="h-12 rounded-2xl bg-muted/40 px-4 focus-visible:!border-amber-500 focus-visible:!ring-amber-500/50"
          />
          {errors.email ? (
            <p role="alert" className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {errors.email}
            </p>
          ) : (
            <p className="hidden text-xs text-muted-foreground group-focus-within:block">
              {t("emailHelper")}
            </p>
          )}
        </FieldContent>
      </Field>

      <Field className="gap-2 group" data-invalid={Boolean(errors.password)}>
        <FieldLabel htmlFor="password" className="text-sm font-medium">
          {t("password")}
        </FieldLabel>
        <FieldContent>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              id="password"
              name="password"
              placeholder={t("createPasswordPlaceholder")}
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              required
              className="h-12 rounded-2xl bg-muted/40 px-4 pr-12 focus-visible:!border-amber-500 focus-visible:!ring-amber-500/50"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? t("hidePassword") : t("showPassword")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
          {errors.password ? (
            <p role="alert" className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {errors.password}
            </p>
          ) : (
            <p className="hidden text-xs text-muted-foreground group-focus-within:block">
              {t("passwordHelper")}
            </p>
          )}
        </FieldContent>
      </Field>

      <FieldSeparator>{t("orContinueWith")}</FieldSeparator>
      <OAuthButtons />

      <Field className="gap-2" data-invalid={Boolean(errors.terms)}>
        <label
          htmlFor="terms"
          className="flex cursor-pointer items-start gap-3 rounded-2xl bg-muted/60 p-4"
        >
          <Checkbox
            id="terms"
            name="terms"
            value="on"
            aria-invalid={Boolean(errors.terms)}
            className="mt-0.5 size-6 shrink-0"
          />
          <span className="text-base leading-relaxed text-foreground">
            {t("termsAgreementPrefix")}{" "}
            <Link
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-amber-600 underline underline-offset-4"
            >
              {t("termsAndConditions")}
            </Link>{" "}
            {t("termsAnd")}{" "}
            <Link
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-amber-600 underline underline-offset-4"
            >
              {t("privacyPolicy")}
            </Link>
          </span>
        </label>
        {errors.terms ? (
          <p role="alert" className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-300">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            {errors.terms}
          </p>
        ) : null}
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
