"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export type HelpTopic = {
  id: string;
  title: string;
  items: { id: string; question: string; answer: string }[];
};

export function HelpCenter({ topics }: { topics: HelpTopic[] }) {
  const t = useTranslations("help");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return topics;
    return topics
      .map((topic) => ({
        ...topic,
        items: topic.items.filter(
          (item) =>
            item.question.toLowerCase().includes(q) ||
            item.answer.toLowerCase().includes(q)
        ),
      }))
      .filter((topic) => topic.items.length > 0);
  }, [topics, query]);

  const hasResults = filtered.length > 0;

  return (
    <div className="space-y-8">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("searchPlaceholder")}
          className="h-12 rounded-2xl bg-muted/40 pl-10"
        />
      </div>

      {hasResults ? (
        filtered.map((topic) => (
          <section key={topic.id} className="space-y-3">
            <h2 className="font-heading text-xl font-semibold tracking-tight">
              {topic.title}
            </h2>
            <div className="space-y-2">
              {topic.items.map((item) => (
                <details
                  key={item.id}
                  name="faq"
                  className="group rounded-2xl border border-border bg-card"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-left text-base font-medium [&::-webkit-details-marker]:hidden">
                    <span>{item.question}</span>
                    <ChevronDown
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground">
                    {item.answer}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))
      ) : (
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <p className="font-heading text-lg font-semibold">{t("emptyTitle")}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("emptyBody")}{" "}
            <a
              href="#contact"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {t("contactLink")}
            </a>
            .
          </p>
        </div>
      )}
    </div>
  );
}
