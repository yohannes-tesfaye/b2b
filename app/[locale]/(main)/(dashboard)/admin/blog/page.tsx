import { requireAdmin } from "@/lib/dashboard-access";
import { Link } from "@/i18n/navigation";
import { FileText, Info, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getAdminBlogCategories,
  getAdminBlogCounts,
  getAdminBlogPosts,
  isServingSamplePosts,
  normaliseAdminBlogFilters,
  pageSizeOr,
} from "@/lib/admin-blog";
import { AdminBlogFilters } from "@/components/dashboard/blog/admin-blog-filters";
import { AdminBlogStats } from "@/components/dashboard/blog/admin-blog-stats";
import { AdminBlogTable } from "@/components/dashboard/blog/admin-blog-table";
import type { AdminBlogQuery } from "@/lib/admin-blog-query";
import { BLOG_CATEGORIES, BLOG_POSTS } from "@/lib/config/blog-posts";

type SearchParams = Promise<{
  page?: string;
  pageSize?: string;
  q?: string;
  status?: string;
  category?: string;
  sort?: string;
}>;

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin();
  const sp = await searchParams;

  const filters = normaliseAdminBlogFilters({
    q: sp.q,
    status: sp.status,
    category: sp.category,
    sort: sp.sort,
  });

  const query: AdminBlogQuery = {
    ...filters,
    page: Math.max(1, Number(sp.page ?? "1") || 1),
    pageSize: pageSizeOr(sp.pageSize),
  };

  const [counts, { posts, total }, dbCategories] = await Promise.all([
    getAdminBlogCounts(),
    getAdminBlogPosts({ filters, page: query.page, pageSize: query.pageSize }),
    getAdminBlogCategories(),
  ]);

  const categories = Array.from(
    new Set([...BLOG_CATEGORIES, ...dbCategories])
  ).sort();

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-xl font-bold sm:text-2xl">Blog</h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Write markdown posts, add cover and inline images, and publish to{" "}
            <Link href="/blog" className="font-medium text-foreground hover:underline">
              /blog
            </Link>
            .
          </p>
        </div>
        <Button
          render={<Link href="/admin/blog/new" />}
          nativeButton={false}
          className="w-full sm:w-auto"
        >
          <Plus />
          New post
        </Button>
      </div>

      {isServingSamplePosts(counts.total) ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-900 dark:text-amber-200">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            The public blog is currently showing the {BLOG_POSTS.length} sample
            posts hardcoded in{" "}
            <code className="rounded bg-amber-500/10 px-1 py-0.5 font-mono text-[11px]">
              lib/config/blog-posts.ts
            </code>
            . Publish your first post here to switch it over to database
            content.
          </p>
        </div>
      ) : null}

      <AdminBlogStats counts={counts} query={query} />
      <AdminBlogFilters query={query} categories={categories} />
      <AdminBlogTable
        key={[filters.q, filters.status, filters.category, filters.sort, query.page, query.pageSize].join("|")}
        posts={posts}
        total={total}
        query={query}
      />

      {counts.total === 0 ? (
        <p className="flex items-center gap-2 rounded-xl border border-dashed p-4 text-xs text-muted-foreground">
          <FileText className="size-4 shrink-0" aria-hidden="true" />
          Tip: run <code className="font-mono">npm run blog:seed</code> to load
          the sample articles into the database, then edit them here.
        </p>
      ) : null}
    </div>
  );
}
