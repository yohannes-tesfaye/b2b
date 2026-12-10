import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "cn";
import { AUTH_FOOTER_LINKS } from "@/lib/config/links";
import {
  Globe2,
  ArrowLeft,
  ListChecks,
  MessageSquare,
  TrendingUp,
  PlusCircle,
  Search,
  Bell,
  ShieldCheck,
  Package,
  MapPin,
} from "lucide-react";

function BrandMark({ tone = "primary" }: { tone?: "primary" | "light" }) {
  return (
    <span
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-xl",
        tone === "primary"
          ? "bg-primary text-primary-foreground"
          : "bg-primary-foreground/15 text-primary-foreground"
      )}
    >
      <Globe2 className="size-5" aria-hidden="true" />
    </span>
  );
}

type AuthSplitLayoutProps = {
  mode: "sign-in" | "sign-up";
  children: React.ReactNode;
};

export default async function AuthSplitLayout({
  mode,
  children,
}: AuthSplitLayoutProps) {
  const t = await getTranslations("auth");
  const translate = t as unknown as (key: string) => string;

  const isSignIn = mode === "sign-in";
  const switchHref = isSignIn ? "/sign-up" : "/log-in";
  const prompt = isSignIn ? t("brandNewHere") : t("brandWelcomeBack");
  const switchLabel = isSignIn ? t("switchSignUp") : t("switchSignIn");

  const benefits = isSignIn
    ? [
        { icon: ListChecks, text: t("signInBenefit1") },
        { icon: MessageSquare, text: t("signInBenefit2") },
        { icon: TrendingUp, text: t("signInBenefit3") },
      ]
    : [
        { icon: PlusCircle, text: t("signUpBenefit1") },
        { icon: Search, text: t("signUpBenefit2") },
        { icon: Bell, text: t("signUpBenefit3") },
      ];
  const stats = [
    { icon: ShieldCheck, text: t("statVerifiedSuppliers") },
    { icon: Package, text: t("statListings") },
    { icon: MapPin, text: t("statAcrossEthiopia") },
  ];
  const panelHeadline = t(isSignIn ? "signInPanelHeadline" : "signUpPanelHeadline");
  const imageFile = isSignIn ? "signin.jpg" : "signup.jpg";
  const imagePath = path.join(process.cwd(), "public", "images", "auth", imageFile);
  const hasImage = existsSync(imagePath);
  const imageAlt = t(isSignIn ? "imageAltSignIn" : "imageAltSignUp");
  const gradientClass = isSignIn
    ? "bg-gradient-to-br from-emerald-700 to-teal-800"
    : "bg-gradient-to-br from-amber-500 to-orange-600";

  return (
    <main className="flex min-h-[calc(100vh-2.5rem)] items-center justify-center bg-background px-4 py-8 sm:px-6 sm:py-12">
      <div className="w-full max-w-5xl">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground lg:hidden"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("backToHome")}
        </Link>

        <div
          className={cn(
            "grid overflow-hidden rounded-3xl bg-card shadow-xl ring-1 ring-border/60 lg:grid-cols-2",
            !isSignIn && "lg:[&>*:first-child]:order-2"
          )}
        >
          <section className="p-6 sm:p-10 lg:p-12">
            <Link
              href="/"
              className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {t("backToHome")}
            </Link>

            <div className="mb-6 rounded-2xl bg-muted/60 p-4 lg:hidden">
              <p className="mb-3 text-sm font-semibold text-foreground">{panelHeadline}</p>
              <ul className="flex flex-col gap-2">
                {benefits.map(({ icon: Icon, text }, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>

            {children}

            <p className="mt-6 text-center text-sm text-muted-foreground lg:hidden">
              {prompt}{" "}
              <Link
                href={switchHref}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {switchLabel}
              </Link>
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
              {AUTH_FOOTER_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="transition-colors hover:text-foreground hover:underline"
                >
                  {translate(link.labelKey)}
                </Link>
              ))}
            </div>
          </section>

          <aside className="relative hidden overflow-hidden text-primary-foreground lg:block">
            {hasImage ? (
              <>
                <Image
                  src={`/images/auth/${imageFile}`}
                  alt={imageAlt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 50vw, 0px"
                  className="object-cover"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/45 to-black/20"
                />
              </>
            ) : (
              <div aria-hidden className={cn("absolute inset-0", gradientClass)} />
            )}

            <div className="relative flex h-full flex-col justify-between p-12">
              <div>
                <Link href="/" className="flex items-center gap-2.5">
                  <BrandMark tone="light" />
                  <span className="font-heading text-lg font-semibold">{t("brandName")}</span>
                </Link>
                <h2 className="mt-14 max-w-sm font-heading text-3xl font-semibold leading-tight xl:text-4xl">
                  {panelHeadline}
                </h2>
                <ul className="mt-6 space-y-4">
                  {benefits.map(({ icon: Icon, text }, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/15">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="text-sm leading-relaxed text-primary-foreground/90">
                        {text}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap gap-2">
                  {stats.map(({ icon: Icon, text }, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 py-1.5 text-xs font-medium text-primary-foreground"
                    >
                      <Icon className="size-3.5" aria-hidden="true" />
                      {text}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-12">
                <p className="text-sm text-primary-foreground/80">{prompt}</p>
                <Link
                  href={switchHref}
                  className="mt-3 inline-flex h-11 items-center justify-center rounded-full border border-primary-foreground/40 px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary-foreground/30"
                >
                  {switchLabel}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
