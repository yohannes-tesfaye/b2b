"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Loader2, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Button } from "../ui/button";
import { Field, FieldLabel, FieldContent, FieldError, FieldSeparator } from "../ui/field";
import { Input } from "../ui/input";
import OAuthButtons from "./OAuthButtons";
import LocaleField from "../i18n/LocaleField";
import { logIn } from "@/utils/auth/log-in-action";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import {
  initialFormState,
  logInSchema,
  zodIssuesToFieldErrors,
  type Translate,
} from "@/lib/validation/auth";

function LogInForm({ next }: { next?: string }) {
  const t = useTranslations("auth");
  const translate = t as unknown as Translate;
  const [state, formAction, isPending] = useActionState(logIn, initialFormState);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);

  useActionFeedback(state);

  const errors = { ...state.fieldErrors, ...clientErrors };
  const fieldError = (name: string) =>
    errors[name] ? [{ message: errors[name] }] : undefined;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const parsed = logInSchema.safeParse({
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    });

    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(zodIssuesToFieldErrors(parsed.error, translate));
      toast.error(translate("validation.formError"));
      const first = ["email", "password"].find((field) =>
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
      {next ? <input type="hidden" name="next" value={next} /> : null}

      <div className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("welcomeBack")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("signInSubtitle")}</p>
      </div>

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
            className="h-12 rounded-2xl bg-muted/40 px-4"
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
        <div className="flex items-center justify-between gap-2">
          <FieldLabel htmlFor="password" className="text-sm font-medium">
            {t("password")}
          </FieldLabel>
          <Link
            href="/forgot-password"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            {t("forgotPassword")}
          </Link>
        </div>
        <FieldContent>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              id="password"
              name="password"
              placeholder={t("passwordPlaceholder")}
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              required
              className="h-12 rounded-2xl bg-muted/40 px-4 pr-12"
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

      <div className="flex flex-col gap-3">
        <Button
          type="submit"
          disabled={isPending}
          className="h-11 w-full rounded-xl"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              {t("signIn")}
            </>
          ) : (
            t("signIn")
          )}
        </Button>

        <FieldSeparator>{t("orContinueWith")}</FieldSeparator>
        <OAuthButtons />
      </div>

      <p className="text-center text-sm text-muted-foreground">
        {t("noAccount")}{" "}
        <Link
          href="/sign-up"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          {t("signUpLink")}
        </Link>
      </p>
    </form>
  );
}

export default LogInForm;
