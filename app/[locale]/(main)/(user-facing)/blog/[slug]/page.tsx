import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock3, Tag } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getBlogPost, getRelatedPosts } from "@/lib/blog";
import { PostBody } from "@/components/blog/PostBody";
import { NewsletterSignup } from "@/components/social/NewsletterSignup";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt, type: "article" },
  };
}

function readingMinutes(body: string) {
  return Math.max(1, Math.round(body.trim().split(/\s+/).length / 220));
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const [{ locale, slug }, t] = await Promise.all([
    params,
    getTranslations("blog"),
  ]);

  const post = await getBlogPost(slug);
  if (!post) notFound();

  const categoryLabels = post.categories.map((category) => {
    const key = `categories.${category}` as "categories.sourcing";
    return t.has(key) ? t(key) : category;
  });

  const related = await getRelatedPosts(post.slug, post.categories);
  const date = new Intl.DateTimeFormat(locale === "am" ? "am-ET" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(post.publishedAt));

  return (
    <main className="pb-(--section-space)">
      <article>
        {/* Header */}
        <header className="border-b border-border bg-card">
          <div className="container-wide max-w-3xl py-8 sm:py-12">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
              {t("backToBlog")}
            </Link>

            <div className="mt-6 flex flex-wrap gap-1.5">
              {categoryLabels.map((label) => (
                <span
                  key={label}
                  className="inline-flex rounded-full bg-brand/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-brand uppercase"
                >
                  {label}
                </span>
              ))}
            </div>

            <h1 className="mt-4 font-heading text-2xl leading-tight font-semibold tracking-tight sm:text-4xl">
              {post.title}
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {post.excerpt}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{post.authorName}</span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5" strokeWidth={1.75} />
                {date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="size-3.5" strokeWidth={1.75} />
                {t("readTime", { minutes: readingMinutes(post.body) })}
              </span>
            </div>
          </div>
        </header>

        {/* Cover */}
        {post.coverImage ? (
          <div className="container-wide max-w-3xl pt-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.coverImage}
              alt={post.title}
              className="aspect-[16/9] w-full rounded-2xl border border-border object-cover"
            />
          </div>
        ) : null}

        {/* Body */}
        <div className="container-wide max-w-3xl py-8 sm:py-10">
          <PostBody body={post.body} />

          {post.tags.length ? (
            <ul className="mt-8 flex flex-wrap gap-2 border-t border-border pt-6">
              {post.tags.map((tag) => (
                <li
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground"
                >
                  <Tag className="size-3" strokeWidth={1.75} />
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}

          {/* CTA */}
          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {t("cta.title")}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{t("cta.body")}</p>
            </div>
            <Link
              href="/products"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
            >
              {t("cta.button")}
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
      </article>

      {/* Related */}
      {related.length ? (
        <section className="container-wide max-w-3xl">
          <h2 className="type-caption text-muted-foreground">{t("related")}</h2>
          <ul className="mt-4 space-y-2">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/blog/${item.slug}`}
                  className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/15"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {item.excerpt}
                    </span>
                  </span>
                  <ArrowUpRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Newsletter */}
      <section className="container-wide max-w-3xl pt-10">
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <p className="text-sm font-semibold text-foreground">
            {t("newsletter.title")}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("newsletter.body")}
          </p>
          <div className="mt-4">
            <NewsletterSignup source="blog" />
          </div>
        </div>
      </section>
    </main>
  );
}
