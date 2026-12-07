"use client";

import { useState, useTransition } from "react";
import { ArrowRight, Check, Loader2, Mail } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { subscribeToNewsletter } from "@/utils/newsletter/actions";

type Source = "footer" | "about" | "blog" | "popup";

/**
 * Newsletter signup used by the footer band and the about page card.
 * `variant="band"` is the single-row footer control; `variant="card"` stacks
 * the field and button for narrow containers.
 */
export function NewsletterSignup({
  source = "footer",
  variant = "band",
  className,
}: {
  source?: Source;
  variant?: "band" | "card";
  className?: string;
}) {
  const t = useTranslations("newsletter");
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await subscribeToNewsletter({ email, source, locale });
      if (result.status === "success") {
        setState("success");
        setMessage(null);
        setEmail("");
        return;
      }
      setState("error");
      setMessage(result.message);
    });
  };

  const stacked = variant === "card";

  return (
    <form onSubmit={submit} className={cn("w-full", className)} noValidate>
      <div className={cn("flex gap-2", stacked ? "flex-col" : "flex-col sm:flex-row")}>
        <label htmlFor={`newsletter-${source}`} className="sr-only">
          {t("placeholder")}
        </label>
        <div className="relative w-full">
          <Mail
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.75}
            aria-hidden
          />
          <input
            id={`newsletter-${source}`}
            type="email"
            name="email"
            required
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (state !== "idle") {
                setState("idle");
                setMessage(null);
              }
            }}
            placeholder={t("placeholder")}
            aria-invalid={state === "error"}
            className="h-11 w-full rounded-full border border-border bg-background pr-4 pl-11 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/25 focus:ring-2 focus:ring-ring/15 aria-invalid:border-destructive"
          />
        </div>
        <Button
          type="submit"
          disabled={isPending}
          className="group h-11 shrink-0 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/85"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : state === "success" ? (
            <Check className="size-4" />
          ) : (
            <>
              {t("button")}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </Button>
      </div>

      <p
        className={cn(
          "mt-2.5 text-xs",
          state === "error" ? "text-destructive" : "text-muted-foreground"
        )}
        aria-live="polite"
      >
        {message ? t(message as "failed") : state === "success" ? t("success") : t("note")}
      </p>
    </form>
  );
}
