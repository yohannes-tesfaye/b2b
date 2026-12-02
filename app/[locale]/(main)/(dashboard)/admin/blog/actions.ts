"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { blogPostSchema, type BlogPostInput } from "@/lib/validation/blog";
import { slugify } from "@/lib/blog-slug";
import { deleteUnusedBlogImages } from "@/utils/blog/image-actions";

/**
 * Admin blog mutations. Every action re-checks the admin role, validates with
 * the shared zod schema and revalidates both the admin list and the public
 * blog routes.
 */

export type SaveBlogPostResult =
  | { status: "success"; id: string; slug: string; published: boolean }
  | {
      status: "error";
      message: string;
      fieldErrors?: Record<string, string>;
    };

function revalidateBlog(slug?: string) {
  revalidatePath("/[locale]/admin/blog", "page");
  revalidatePath("/[locale]/admin", "page");
  revalidatePath("/[locale]/blog", "page");
  if (slug) revalidatePath("/[locale]/blog/[slug]", "page");
  revalidatePath("/[locale]/blog/[slug]", "page");
}

/** Appends -2, -3 … until the slug is free (ignoring the post being edited). */
async function uniqueSlug(base: string, ignoreId?: string) {
  let candidate = base;
  let suffix = 1;

  for (;;) {
    const existing = await prisma.blogPost.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === ignoreId) return candidate;
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
}

/** `2026-01-31` → noon UTC that day, so time zones do not shift the date. */
function parsePublishedAt(value: string | undefined) {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function saveBlogPost(
  input: BlogPostInput & { id?: string }
): Promise<SaveBlogPostResult> {
  let admin;
  try {
    admin = await requireAdminUser();
  } catch {
    return { status: "error", message: "You do not have permission to edit posts." };
  }

  const parsed = blogPostSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return {
      status: "error",
      message: "Check the highlighted fields.",
      fieldErrors,
    };
  }

  const data = parsed.data;
  const existing = input.id
    ? await prisma.blogPost.findUnique({ where: { id: input.id } })
    : null;

  if (input.id && !existing) {
    return { status: "error", message: "That post no longer exists." };
  }

  try {
    const slug = await uniqueSlug(data.slug, input.id);
    const requestedDate = parsePublishedAt(data.publishedAt || undefined);
    // Publishing without a date stamps "now"; editing a published post keeps
    // whatever date it already had unless the editor changed it.
    const publishedAt = data.published
      ? requestedDate ?? existing?.publishedAt ?? new Date()
      : requestedDate ?? existing?.publishedAt ?? null;

    const payload = {
      slug,
      title: data.title,
      excerpt: data.excerpt,
      body: data.body,
      coverImage: data.coverImage || null,
      categories: data.categories,
      authorName: data.authorName,
      tags: data.tags,
      featured: data.featured,
      published: data.published,
      publishedAt,
    };

    const saved = existing
      ? await prisma.blogPost.update({ where: { id: existing.id }, data: payload })
      : await prisma.blogPost.create({
          data: { ...payload, authorId: admin.id },
        });

    revalidateBlog(saved.slug);
    if (existing && existing.slug !== saved.slug) {
      revalidatePath(`/[locale]/blog/${existing.slug}`, "page");
    }

    return {
      status: "success",
      id: saved.id,
      slug: saved.slug,
      published: saved.published,
    };
  } catch (error) {
    console.error("[admin-blog] save failed", error);
    return { status: "error", message: "Could not save the post. Try again." };
  }
}

export async function setBlogPostPublished(
  id: string,
  published: boolean
): Promise<{ status: "success" | "error"; message?: string }> {
  try {
    await requireAdminUser();
  } catch {
    return { status: "error", message: "Not allowed." };
  }

  try {
    const post = await prisma.blogPost.findUnique({
      where: { id },
      select: { slug: true, publishedAt: true },
    });
    if (!post) return { status: "error", message: "Post not found." };

    await prisma.blogPost.update({
      where: { id },
      data: {
        published,
        publishedAt: published ? post.publishedAt ?? new Date() : post.publishedAt,
      },
    });

    revalidateBlog(post.slug);
    return { status: "success" };
  } catch (error) {
    console.error("[admin-blog] publish toggle failed", error);
    return { status: "error", message: "Could not update the post." };
  }
}

export async function deleteBlogPost(
  id: string
): Promise<{ status: "success" | "error"; message?: string }> {
  try {
    await requireAdminUser();
  } catch {
    return { status: "error", message: "Not allowed." };
  }

  try {
    const post = await prisma.blogPost.findUnique({
      where: { id },
      select: { slug: true, body: true, coverImage: true },
    });
    if (!post) return { status: "error", message: "Post not found." };

    await prisma.blogPost.delete({ where: { id } });

    // Best effort: drop uploaded images nothing references any more.
    const text = `${post.coverImage ?? ""}\n${post.body}`;
    const ids = Array.from(text.matchAll(/\/api\/blog-images\/([a-z0-9]+)/gi)).map(
      (match) => match[1] as string
    );
    if (ids.length) void deleteUnusedBlogImages(ids);

    revalidateBlog(post.slug);
    return { status: "success" };
  } catch (error) {
    console.error("[admin-blog] delete failed", error);
    return { status: "error", message: "Could not delete the post." };
  }
}

export async function duplicateBlogPost(
  id: string
): Promise<{ status: "success" | "error"; message?: string; newId?: string }> {
  let admin;
  try {
    admin = await requireAdminUser();
  } catch {
    return { status: "error", message: "Not allowed." };
  }

  try {
    const post = await prisma.blogPost.findUnique({ where: { id } });
    if (!post) return { status: "error", message: "Post not found." };

    const slug = await uniqueSlug(`${post.slug}-copy`);

    const copy = await prisma.blogPost.create({
      data: {
        slug,
        title: `${post.title} (copy)`,
        excerpt: post.excerpt,
        body: post.body,
        coverImage: post.coverImage,
        categories: post.categories,
        authorName: post.authorName,
        authorId: admin.id,
        tags: post.tags,
        featured: false,
        published: false,
        publishedAt: null,
      },
      select: { id: true },
    });

    revalidateBlog();
    return { status: "success", newId: copy.id };
  } catch (error) {
    console.error("[admin-blog] duplicate failed", error);
    return { status: "error", message: "Could not duplicate the post." };
  }
}

export type SlugSuggestionsResult =
  | { status: "success"; slugs: string[] }
  | { status: "error"; message: string };

/**
 * Three slugs that are free right now, derived from the title. The editor
 * calls this as the admin types so a collision is obvious before saving
 * (the save itself still appends a suffix as a last resort).
 */
export async function suggestBlogSlugs(input: {
  title: string;
  id?: string;
}): Promise<SlugSuggestionsResult> {
  try {
    await requireAdminUser();
  } catch {
    return { status: "error", message: "Not allowed." };
  }

  const title = String(input?.title ?? "").trim();
  if (title.length < 4) return { status: "success", slugs: [] };

  // Leave room for a `-2` suffix inside the 80-character slug limit.
  const base = slugify(title).slice(0, 77);
  if (!base) return { status: "success", slugs: [] };

  try {
    const rows = await prisma.blogPost.findMany({
      where: {
        slug: { startsWith: base },
        ...(input.id ? { NOT: { id: input.id } } : {}),
      },
      select: { slug: true },
    });
    const taken = new Set(rows.map((row) => row.slug));

    const slugs: string[] = [];
    for (let n = 1; slugs.length < 3 && n < 200; n += 1) {
      const candidate = n === 1 ? base : `${base}-${n}`;
      if (!taken.has(candidate)) slugs.push(candidate);
    }

    return { status: "success", slugs };
  } catch (error) {
    console.error("[admin-blog] slug suggestion failed", error);
    return { status: "error", message: "Could not check slugs." };
  }
}
