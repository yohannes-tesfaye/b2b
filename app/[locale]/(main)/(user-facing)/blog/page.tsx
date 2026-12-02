import type { Metadata } from "next";
import { ArrowUpRight, CalendarDays, Clock3 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "cn";
import { getBlogPosts } from "@/lib/blog";
import { BLOG_CATEGORIES } from "@/lib/config/blog-posts";
import { NewsletterSignup } from "@/components/social/NewsletterSignup";

type SearchParams = Promise<{ category?: string }>;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("blog");
  return { title: t("metaTitle"), description: t("metaDescription") };
}

function readingMinutes(body: string) {
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}

/** Falls back to the raw category for ones an admin added in the editor. */
function categoryLabel(
  t: ((key: "categories.sourcing") => string) & {
    has: (key: "categories.sourcing") => boolean;
  },
  category: string
) {
  const key = `categories.${category}` as "categories.sourcing";
  try {
    return t.has(key) ? t(key) : category;
  } catch {
    return category;
  }
}

function categoryLabels(
  t: Parameters<typeof categoryLabel>[0],
  categories: string[]
) {
  return categories.map((category) => categoryLabel(t, category)).join(" · ");
}

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "am" ? "am-ET" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export default async function BlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: SearchParams;
}) {
  const [{ locale }, sp, t, posts] = await Promise.all([
    params,
    searchParams,
    getTranslations("blog"),
    getBlogPosts(),
  ]);

  const activeCategory =
    sp.category && BLOG_CATEGORIES.includes(sp.category as (typeof BLOG_CATEGORIES)[number])
      ? sp.category
      : null;

  const filtered = activeCategory
    ? posts.filter((post) => post.categories.includes(activeCategory))
    : posts;

  const [lead, ...rest] = filtered;

  return (
    <main className="pb-(--section-space)">
      {/* Header */}
      <section className="border-b border-border bg-card">
        <div className="container-wide py-12 sm:py-16">
          <p className="type-caption text-brand">{t("eyebrow")}</p>
          <h1 className="type-section mt-3 max-w-2xl">{t("title")}</h1>
          <p className="type-body mt-4 max-w-2xl text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>
      </section>

      {/* Category filter */}
      <div className="container-wide pt-8">
        <nav
          aria-label={t("filterLabel")}
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <Link
            href="/blog"
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
              activeCategory
                ? "border-border text-foreground/70 hover:bg-muted"
                : "border-foreground bg-foreground text-background"
            )}
          >
            {t("all")}
          </Link>
          {BLOG_CATEGORIES.map((category) => (
            <Link
              key={category}
              href={`/blog?category=${category}`}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
                activeCategory === category
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-foreground/70 hover:bg-muted"
              )}
            >
              {t(`categories.${category}`)}
            </Link>
          ))}
        </nav>
      </div>

      {/* Posts */}
      <div className="container-wide pt-8">
        {filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            {t("empty")}
          </p>
        ) : (
          <>
            {/* Lead story */}
            {lead ? (
              <article className="group overflow-hidden rounded-3xl border border-border bg-card">
                <div className="grid gap-0 lg:grid-cols-[1.15fr_1fr]">
                  <div className="relative min-h-40 overflow-hidden bg-gradient-to-br from-brand/20 via-brand/5 to-transparent p-6 sm:p-8">
                    {lead.coverImage ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={lead.coverImage}
                          alt=""
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                        <span
                          aria-hidden
                          className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"
                        />
                      </>
                    ) : (
                      <p className="mt-16 hidden text-5xl leading-none font-semibold text-brand/25 sm:block">
                        {lead.title.slice(0, 1)}
                      </p>
                    )}
                    <span className="relative inline-flex rounded-full bg-background/85 px-3 py-1 text-[11px] font-semibold tracking-wide text-brand uppercase backdrop-blur">
                      {categoryLabels(t, lead.categories)}
                    </span>
                    {lead.coverImage ? (
                      <p className="absolute bottom-4 left-6 text-sm font-semibold text-white/90">
                        {lead.authorName}
                      </p>
                    ) : null}
                  </div>

                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-3.5" strokeWidth={1.75} />
                        {formatDate(lead.publishedAt, locale)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 className="size-3.5" strokeWidth={1.75} />
                        {t("readTime", { minutes: readingMinutes(lead.body) })}
                      </span>
                    </div>

                    <h2 className="mt-3 font-heading text-xl leading-snug font-semibold tracking-tight sm:text-2xl">
                      <Link href={`/blog/${lead.slug}`} className="hover:underline">
                        {lead.title}
                      </Link>
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {lead.excerpt}
                    </p>

                    <Link
                      href={`/blog/${lead.slug}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                    >
                      {t("readMore")}
                      <ArrowUpRight className="size-4" />
                    </Link>
                  </div>
                </div>
              </article>
            ) : null}

            {/* Grid */}
            {rest.length ? (
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((post) => (
                  <li key={post.slug}>
                    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-foreground/15">
                      {post.coverImage ? (
                        <Link href={`/blog/${post.slug}`} className="block">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={post.coverImage}
                            alt=""
                            className="aspect-[16/9] w-full object-cover"
                          />
                        </Link>
                      ) : null}
                      <div className="flex flex-1 flex-col p-5">
                      <span className="text-[11px] font-semibold tracking-wide text-brand uppercase">
                        {categoryLabels(t, post.categories)}
                      </span>
                      <h3 className="mt-2 font-heading text-base leading-snug font-semibold">
                        <Link href={`/blog/${post.slug}`} className="hover:underline">
                          {post.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                        {post.excerpt}
                      </p>
                      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                        <span>{formatDate(post.publishedAt, locale)}</span>
                        <span>{t("readTime", { minutes: readingMinutes(post.body) })}</span>
                      </div>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        )}
      </div>

      {/* Newsletter */}
      <section className="container-wide pt-12">
        <div className="grid gap-6 rounded-3xl border border-border bg-card p-6 sm:p-10 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div>
            <p className="type-caption text-brand">{t("newsletter.eyebrow")}</p>
            <h2 className="type-subheading mt-3">{t("newsletter.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t("newsletter.body")}
            </p>
          </div>
          <NewsletterSignup source="blog" variant="card" />
        </div>
      </section>
    </main>
  );
}
