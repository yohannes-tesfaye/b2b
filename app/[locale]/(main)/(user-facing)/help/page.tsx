import { getTranslations } from "next-intl/server";
import { HelpCenter } from "@/components/Help/HelpCenter";
import { ContactSection } from "@/components/Help/ContactSection";
import { FAQ_TOPICS } from "@/lib/help/faq";

export async function generateMetadata() {
  const t = await getTranslations("help");

  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

export default async function HelpPage() {
  const t = await getTranslations("help");
  const translate = t as unknown as (key: string) => string;

  const topics = FAQ_TOPICS.map((topic) => ({
    id: topic.id,
    title: translate(`topics.${topic.id}`),
    items: topic.items.map((item) => ({
      id: item.id,
      question: translate(`q.${item.qKey}`),
      answer: translate(`a.${item.aKey}`),
    })),
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: topics.flatMap((topic) =>
      topic.items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      }))
    ),
  };

  return (
    <main className="container-wide py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-3 text-base text-muted-foreground">{t("subtitle")}</p>

        <div className="mt-8">
          <HelpCenter topics={topics} />
        </div>

        <section id="contact" className="mt-16 scroll-mt-24">
          <ContactSection />
        </section>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}
