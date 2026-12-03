import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageSquareText, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { SITE, SITE_ADDRESS_LINE } from "@/lib/config/site";
import { ContactForm } from "@/components/social/ContactForm";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("contact");
  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function ContactPage() {
  const t = await getTranslations("contact");
  const user = await getCurrentUser().catch(() => null);

  return (
    <main className="pb-(--section-space)">
      <section className="border-b border-border bg-card">
        <div className="container-wide py-12 sm:py-(--section-space)">
          <p className="type-caption text-brand">{t("eyebrow")}</p>
          <h1 className="type-section mt-3 max-w-2xl">{t("title")}</h1>
          <p className="type-body mt-4 max-w-xl text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>
      </section>

      <div className="container-wide grid gap-8 py-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14 lg:py-14">
        {/* Form */}
        <section className="order-2 lg:order-1">
          <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <MessageSquareText className="size-4.5" strokeWidth={1.75} />
              </span>
              <div>
                <h2 className="type-subheading">{t("formTitle")}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t("formSubtitle")}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <ContactForm
                defaultName={user?.companyName || user?.name || ""}
                defaultEmail={user?.email ?? ""}
              />
            </div>
          </div>
        </section>

        {/* Direct channels */}
        <aside className="order-1 space-y-3 lg:order-2">
          <a
            href={SITE.emailHref}
            className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-foreground/15 sm:p-5"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <Mail className="size-4" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {t("channels.email.title")}
              </p>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">
                {SITE.email}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("channels.email.hint")}
              </p>
            </div>
          </a>

          <a
            href={SITE.phoneHref}
            className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-foreground/15 sm:p-5"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <Phone className="size-4" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {t("channels.phone.title")}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {SITE.phone}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("channels.phone.hint")}
              </p>
            </div>
          </a>

          <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <MapPin className="size-4" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {t("channels.office.title")}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {SITE_ADDRESS_LINE}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <Clock className="size-4" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {t("channels.hours.title")}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {SITE.hours}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <p className="text-sm font-semibold text-foreground">
              {t("helpful.title")}
            </p>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li>
                <Link
                  href="/#how-it-works"
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  {t("helpful.howItWorks")}
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  {t("helpful.blog")}
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  {t("helpful.categories")}
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
