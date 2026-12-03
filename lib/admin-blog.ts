import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { BLOG_POSTS } from "@/lib/config/blog-posts";
import { markdownStats } from "@/lib/markdown";
import {
  ADMIN_BLOG_PAGE_SIZES,
  ADMIN_BLOG_SORTS,
  ADMIN_BLOG_STATUS_FILTERS,
  type AdminBlogQuery,
} from "@/lib/admin-blog-query";

/**
 * Data layer for the admin blog screens. Mirrors `lib/admin-users.ts`:
 * normalise filters, build the where clause once, return rows + total.
 */

export type AdminBlogPostRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  categories: string[];
  authorName: string;
  tags: string[];
  featured: boolean;
  published: boolean;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  words: number;
  minutes: number;
};

export type AdminBlogFilters = {
  q?: string;
  status?: string;
  category?: string;
  sort?: string;
};

export function normaliseAdminBlogFilters(
  filters: AdminBlogFilters
): Required<AdminBlogFilters> {
  const status = ADMIN_BLOG_STATUS_FILTERS.includes(
    (filters.status ?? "") as (typeof ADMIN_BLOG_STATUS_FILTERS)[number]
  )
    ? (filters.status as string)
    : "all";

  const sort = ADMIN_BLOG_SORTS.includes(
    (filters.sort ?? "") as (typeof ADMIN_BLOG_SORTS)[number]
  )
    ? (filters.sort as string)
    : "updated";

  return {
    q: (filters.q ?? "").trim(),
    status,
    category: (filters.category ?? "").trim() || "all",
    sort,
  };
}

function buildWhere(
  filters: ReturnType<typeof normaliseAdminBlogFilters>
): Prisma.BlogPostWhereInput {
  const where: Prisma.BlogPostWhereInput = {};

  if (filters.status === "published") where.published = true;
  if (filters.status === "draft") where.published = false;
  if (filters.category !== "all") {
    where.categories = { has: filters.category };
  }

  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: "insensitive" } },
      { slug: { contains: filters.q, mode: "insensitive" } },
      { excerpt: { contains: filters.q, mode: "insensitive" } },
      { authorName: { contains: filters.q, mode: "insensitive" } },
      { tags: { has: filters.q } },
    ];
  }

  return where;
}

function orderBy(
  sort: string
): Prisma.BlogPostOrderByWithRelationInput[] {
  if (sort === "published") {
    return [{ publishedAt: { sort: "desc", nulls: "last" } }, { updatedAt: "desc" }];
  }
  if (sort === "title") return [{ title: "asc" }];
  return [{ updatedAt: "desc" }];
}

export async function getAdminBlogPosts({
  filters,
  page,
  pageSize,
}: {
  filters: ReturnType<typeof normaliseAdminBlogFilters>;
  page: number;
  pageSize: number;
}) {
  const where = buildWhere(filters);

  const [rows, total] = await Promise.all([
    prisma.blogPost.findMany({
      where,
      orderBy: orderBy(filters.sort),
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        body: true,
        coverImage: true,
        categories: true,
        authorName: true,
        tags: true,
        featured: true,
        published: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.blogPost.count({ where }),
  ]);

  return {
    posts: rows.map((row) => {
      const stats = markdownStats(row.body);
      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        excerpt: row.excerpt,
        coverImage: row.coverImage,
        categories: row.categories,
        authorName: row.authorName,
        tags: row.tags,
        featured: row.featured,
        published: row.published,
        publishedAt: row.publishedAt,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        words: stats.words,
        minutes: stats.minutes,
      } satisfies AdminBlogPostRow;
    }),
    total,
  };
}

export async function getAdminBlogCounts() {
  const [total, published, drafts, featured] = await Promise.all([
    prisma.blogPost.count(),
    prisma.blogPost.count({ where: { published: true } }),
    prisma.blogPost.count({ where: { published: false } }),
    prisma.blogPost.count({ where: { featured: true } }),
  ]);

  return { total, published, drafts, featured };
}

/** Categories actually present in the database, merged with the built-ins. */
export async function getAdminBlogCategories() {
  try {
    const rows = await prisma.blogPost.findMany({
      select: { categories: true },
    });
    return Array.from(new Set(rows.flatMap((row) => row.categories)))
      .filter(Boolean)
      .sort();
  } catch {
    return [];
  }
}

/** Tags already used on any post, most used first, for the editor suggestions. */
export async function getAdminBlogTags(limit = 60) {
  try {
    const rows = await prisma.blogPost.findMany({ select: { tags: true } });
    const counts = new Map<string, number>();
    for (const row of rows) {
      for (const tag of row.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, limit)
      .map(([tag]) => tag);
  } catch {
    return [];
  }
}

export type AdminBlogPostDetail = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  coverImage: string | null;
  categories: string[];
  authorName: string;
  tags: string[];
  featured: boolean;
  published: boolean;
  publishedAt: string;
  createdAt: Date;
  updatedAt: Date;
};

export async function getAdminBlogPost(
  id: string
): Promise<AdminBlogPostDetail | null> {
  const row = await prisma.blogPost.findUnique({ where: { id } });
  if (!row) return null;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    coverImage: row.coverImage,
    categories: row.categories,
    authorName: row.authorName,
    tags: row.tags,
    featured: row.featured,
    published: row.published,
    publishedAt:
      (row.publishedAt ?? row.createdAt).toISOString().slice(0, 10),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/**
 * True when `/blog` is currently serving the hardcoded sample posts from
 * `lib/config/blog-posts.ts` instead of database rows. The admin list shows a
 * banner in that case so nobody wonders why deleting everything brings posts
 * back.
 */
export function isServingSamplePosts(total: number) {
  return total === 0 && BLOG_POSTS.length > 0;
}

export function pageSizeOr(value: unknown): number {
  const parsed = Number(value);
  return ADMIN_BLOG_PAGE_SIZES.includes(
    parsed as (typeof ADMIN_BLOG_PAGE_SIZES)[number]
  )
    ? parsed
    : 10;
}

export function queryFromSearchParams(
  sp: Record<string, string | undefined>
): AdminBlogQuery {
  const filters = normaliseAdminBlogFilters({
    q: sp.q,
    status: sp.status,
    category: sp.category,
    sort: sp.sort,
  });

  return {
    ...filters,
    page: Math.max(1, Number(sp.page ?? "1") || 1),
    pageSize: pageSizeOr(sp.pageSize),
  };
}
