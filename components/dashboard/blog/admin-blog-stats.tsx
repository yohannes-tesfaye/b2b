import { Link } from "@/i18n/navigation";
import { FileCheck2, FileText, PenLine, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { adminBlogHref, type AdminBlogQuery } from "@/lib/admin-blog-query";

type Counts = {
  total: number;
  published: number;
  drafts: number;
  featured: number;
};

export function AdminBlogStats({
  counts,
  query,
}: {
  counts: Counts;
  query: AdminBlogQuery;
}) {
  const cards = [
    {
      key: "all",
      label: "All posts",
      value: counts.total,
      icon: FileText,
      href: adminBlogHref({ ...query, status: "all", page: 1 }),
      active: query.status === "all",
      highlight: true,
      hint: "Drafts and live posts",
    },
    {
      key: "published",
      label: "Published",
      value: counts.published,
      icon: FileCheck2,
      href: adminBlogHref({ ...query, status: "published", page: 1 }),
      active: query.status === "published",
      highlight: false,
      hint: "Visible on /blog",
    },
    {
      key: "draft",
      label: "Drafts",
      value: counts.drafts,
      icon: PenLine,
      href: adminBlogHref({ ...query, status: "draft", page: 1 }),
      active: query.status === "draft",
      highlight: false,
      hint: "Only admins can see these",
    },
    {
      key: "featured",
      label: "Featured",
      value: counts.featured,
      icon: Star,
      href: adminBlogHref({ ...query, status: "all", page: 1 }),
      active: false,
      highlight: false,
      hint: "Leads the blog page",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {cards.map((card) => (
        <Link
          key={card.key}
          href={card.href}
          className="rounded-xl outline-none transition-transform focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99]"
        >
          <Card
            className={
              card.active
                ? "h-full ring-2 ring-primary/50 transition-colors"
                : "h-full transition-colors hover:bg-muted/40"
            }
          >
            <CardContent className="flex items-start justify-between gap-2 p-3 sm:p-4">
              <div className="space-y-1">
                <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase sm:text-xs">
                  {card.label}
                </p>
                <p
                  className={
                    card.highlight
                      ? "text-2xl font-semibold text-primary sm:text-3xl"
                      : "text-2xl font-semibold sm:text-3xl"
                  }
                >
                  {card.value}
                </p>
                <p className="hidden text-xs text-muted-foreground sm:block">
                  {card.hint}
                </p>
              </div>
              <div
                className={
                  card.highlight
                    ? "rounded-lg bg-primary/10 p-1.5 text-primary sm:p-2"
                    : "rounded-lg bg-muted p-1.5 text-muted-foreground sm:p-2"
                }
              >
                <card.icon className="size-3.5 sm:size-4" aria-hidden="true" />
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
