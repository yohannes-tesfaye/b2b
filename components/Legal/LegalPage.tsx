"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowUp } from "lucide-react";

export type LegalSection = {
  id: string;
  title: string;
  content: ReactNode;
};

type LegalPageProps = {
  title: string;
  sections: LegalSection[];
};

export default function LegalPage({ title, sections }: LegalPageProps) {
  const t = useTranslations("legal");
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="min-h-full bg-background px-4 py-10 sm:py-14">
      <div className="mx-auto w-full max-w-[1100px] lg:grid lg:grid-cols-[220px_minmax(0,720px)] lg:items-start lg:justify-center lg:gap-10">
        <aside className="hidden lg:block">
          <nav aria-label={t("onThisPage")} className="sticky top-10">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("onThisPage")}
            </p>
            <ol className="space-y-1 border-l border-border pl-4 text-sm">
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToSection(section.id);
                    }}
                    className="block rounded-sm py-2 leading-snug text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="mr-1 tabular-nums">{index + 1}.</span>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="w-full rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border/60 sm:p-10">
          <header className="border-b border-border pb-6">
            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {t("lastUpdated", { date: t("lastUpdatedDate") })}
            </p>
            <p className="mt-4 rounded-lg border border-warm/40 bg-warm-soft px-4 py-3 text-sm leading-relaxed text-warm-foreground">
              {t("draftNotice")}
            </p>
          </header>

          <div className="mt-6 lg:hidden">
            <label htmlFor="legal-jump" className="mb-2 block text-sm font-medium">
              {t("jumpToSection")}
            </label>
            <select
              id="legal-jump"
              defaultValue=""
              onChange={(event) => {
                const id = event.target.value;
                if (!id) return;
                scrollToSection(id);
                event.target.value = "";
              }}
              className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="" disabled>
                {t("jumpToSection")}
              </option>
              {sections.map((section, index) => (
                <option key={section.id} value={section.id}>
                  {index + 1}. {section.title}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-8 space-y-10">
            {sections.map((section, index) => (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
                  <span className="mr-2 tabular-nums text-muted-foreground">
                    {index + 1}.
                  </span>
                  <a
                    href={`#${section.id}`}
                    className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {section.title}
                  </a>
                </h2>
                <div className="mt-3 space-y-3 text-base leading-relaxed text-muted-foreground">
                  {section.content}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>

      {showBackToTop ? (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label={t("backToTop")}
          className="fixed bottom-6 right-4 z-40 inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-primary px-3 text-sm font-medium text-primary-foreground shadow-lg transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:right-6"
        >
          <ArrowUp className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t("backToTop")}</span>
        </button>
      ) : null}
    </main>
  );
}
