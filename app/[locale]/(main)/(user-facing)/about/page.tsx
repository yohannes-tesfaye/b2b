import type { Metadata } from "next";
import {
  ArrowUpRight,
  BadgeCheck,
  Factory,
  Globe2,
  Handshake,
  Package,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SITE_ADDRESS_LINE } from "@/lib/config/site";
import { NewsletterSignup } from "@/components/social/NewsletterSignup";

const STATS = [
  { key: "suppliers", value: "1,200+" },
  { key: "categories", value: "18" },
  { key: "countries", value: "24" },
  { key: "responseTime", value: "< 24h" },
] as const;

const VALUES = [
  { key: "verified", icon: BadgeCheck },
  { key: "transparent", icon: ShieldCheck },
  { key: "local", icon: Factory },
  { key: "direct", icon: Handshake },
] as const;

const MILESTONES = [
  { key: "founded", year: "2024" },
  { key: "firstThousand", year: "2025" },
  { key: "regional", year: "2025" },
  { key: "next", year: "2026" },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("about");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function AboutPage() {
  const t = await getTranslations("about");

  return (
    <main className="pb-(--section-space)">
      {/* Hero */}
      <section className="border-b border-border bg-card">
        <div className="container-wide py-(--section-space)">
          <p className="type-caption text-brand">{t("eyebrow")}</p>
          <h1 className="type-hero mt-4 max-w-3xl">{t("title")}</h1>
          <p className="type-body mt-5 max-w-2xl text-muted-foreground">
            {t("subtitle")}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/products"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
            >
              {t("ctaBrowse")}
              <ArrowUpRight className="size-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              {t("ctaContact")}
            </Link>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.key} className="bg-card px-4 py-5 sm:px-5">
                <dt className="text-xs text-muted-foreground">
                  {t(`stats.${stat.key}`)}
                </dt>
                <dd className="mt-1 font-heading text-2xl font-semibold tracking-tight">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Story */}
      <section className="container-wide py-(--section-space)">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <p className="type-caption text-brand">{t("story.eyebrow")}</p>
            <h2 className="type-section mt-3">{t("story.title")}</h2>
            <div className="type-body mt-5 space-y-4 text-muted-foreground">
              <p>{t("story.p1")}</p>
              <p>{t("story.p2")}</p>
              <p>{t("story.p3")}</p>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
            <div className="flex items-center gap-2 text-brand">
              <Sparkles className="size-4" strokeWidth={1.75} />
              <p className="type-caption">{t("mission.eyebrow")}</p>
            </div>
            <p className="mt-4 font-heading text-xl leading-snug font-semibold tracking-tight text-foreground sm:text-2xl">
              {t("mission.title")}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {t("mission.body")}
            </p>

            <div className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
              <p className="inline-flex items-start gap-2 text-foreground/80">
                <Globe2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                {SITE_ADDRESS_LINE}
              </p>
              <p className="inline-flex items-start gap-2 text-foreground/80">
                <Users className="mt-0.5 size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                {t("mission.team")}
              </p>
              <p className="inline-flex items-start gap-2 text-foreground/80">
                <Package className="mt-0.5 size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                {t("mission.coverage")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-y border-border bg-card">
        <div className="container-wide py-(--section-space)">
          <h2 className="type-section max-w-2xl">{t("values.title")}</h2>
          <p className="type-body mt-3 max-w-xl text-muted-foreground">
            {t("values.subtitle")}
          </p>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <li
                  key={value.key}
                  className="rounded-2xl border border-border bg-background p-5"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-card text-brand">
                    <Icon className="size-4.5" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-4 text-sm font-semibold text-foreground">
                    {t(`values.items.${value.key}.title`)}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {t(`values.items.${value.key}.body`)}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Timeline */}
      <section className="container-wide py-(--section-space)">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="type-caption text-brand">{t("timeline.eyebrow")}</p>
            <h2 className="type-section mt-3">{t("timeline.title")}</h2>
          </div>

          <ol className="relative space-y-6 border-l border-border pl-6">
            {MILESTONES.map((milestone) => (
              <li key={milestone.key} className="relative">
                <span className="absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full border-2 border-background bg-brand" />
                <p className="text-xs font-semibold text-brand">
                  {milestone.year}
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {t(`timeline.items.${milestone.key}.title`)}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {t(`timeline.items.${milestone.key}.body`)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Newsletter + contact */}
      <section className="container-wide">
        <div className="grid gap-6 rounded-3xl border border-border bg-card p-6 sm:p-10 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div>
            <p className="type-caption text-brand">{t("newsletter.eyebrow")}</p>
            <h2 className="type-subheading mt-3">
              {t("newsletter.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t("newsletter.body")}
            </p>
          </div>
          <NewsletterSignup source="about" variant="card" />
        </div>
      </section>
    </main>
  );
}
