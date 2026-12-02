/** Query state for `/admin/blog`, kept separate so client components can build
 * links without importing the server-only data layer. */

export const ADMIN_BLOG_PAGE_SIZES = [10, 20, 50] as const;

export const ADMIN_BLOG_STATUS_FILTERS = ["all", "published", "draft"] as const;

export const ADMIN_BLOG_SORTS = ["updated", "published", "title"] as const;

export type AdminBlogQuery = {
  q: string;
  status: string;
  category: string;
  sort: string;
  page: number;
  pageSize: number;
};

export const DEFAULT_ADMIN_BLOG_QUERY: AdminBlogQuery = {
  q: "",
  status: "all",
  category: "all",
  sort: "updated",
  page: 1,
  pageSize: 10,
};

export function adminBlogHref(query: AdminBlogQuery): string {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.status && query.status !== "all") params.set("status", query.status);
  if (query.category && query.category !== "all") {
    params.set("category", query.category);
  }
  if (query.sort && query.sort !== "updated") params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  if (query.pageSize !== 10) params.set("pageSize", String(query.pageSize));
  const search = params.toString();
  return search ? `/admin/blog?${search}` : "/admin/blog";
}
