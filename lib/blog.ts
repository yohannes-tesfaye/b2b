import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { BLOG_POSTS, type BlogPostSeed } from "@/lib/config/blog-posts";

/**
 * Blog access. Reads `blog_post` and falls back to the curated posts in
 * `lib/config/blog-posts.ts` when the table is empty or unreachable, so the
 * editorial pages always render.
 */

export type BlogPost = BlogPostSeed & {
  featured: boolean;
  /** Uploaded cover (`/api/blog-images/...`), a remote URL, or null. */
  coverImage: string | null;
  /** True when the post came from the database rather than the fallback. */
  fromDatabase: boolean;
};

function fromSeed(post: BlogPostSeed): BlogPost {
  return {
    ...post,
    featured: post.featured ?? false,
    coverImage: null,
    fromDatabase: false,
  };
}

/** Newest first, with featured posts pulled to the top for the lead slot. */
function sortPosts(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => {
    const featured = Number(b.featured) - Number(a.featured);
    if (featured !== 0) return featured;
    return b.publishedAt.localeCompare(a.publishedAt);
  });
}

function publishedSeeds(): BlogPost[] {
  return sortPosts(BLOG_POSTS.map(fromSeed));
}

export const getBlogPosts = cache(async (): Promise<BlogPost[]> => {
  try {
    const rows = await prisma.blogPost.findMany({
      where: { published: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      select: {
        slug: true,
        title: true,
        excerpt: true,
        body: true,
        coverImage: true,
        categories: true,
        authorName: true,
        tags: true,
        featured: true,
        publishedAt: true,
      },
    });

    if (rows.length) {
      return sortPosts(
        rows.map((row) => ({
          slug: row.slug,
          title: row.title,
          excerpt: row.excerpt,
          body: row.body,
          coverImage: row.coverImage,
          categories: row.categories,
          authorName: row.authorName,
          tags: row.tags,
          featured: row.featured,
          publishedAt: (row.publishedAt ?? new Date())
            .toISOString()
            .slice(0, 10),
          fromDatabase: true,
        }))
      );
    }
  } catch (error) {
    console.warn("[blog] database unavailable, using curated posts", error);
  }

  return publishedSeeds();
});

export const getBlogPost = cache(async (slug: string) => {
  const posts = await getBlogPosts();
  return posts.find((post) => post.slug === slug) ?? null;
});

/** Posts in the same category, most recent first, excluding `slug`. */
export const getRelatedPosts = cache(
  async (slug: string, categories: string[]) => {
    const posts = await getBlogPosts();
    const sharesCategory = (post: BlogPost) =>
      post.categories.some((category) => categories.includes(category));
    const sameCategory = posts.filter(
      (post) => post.slug !== slug && sharesCategory(post)
    );
    const others = posts.filter(
      (post) => post.slug !== slug && !sharesCategory(post)
    );
    return [...sameCategory, ...others].slice(0, 3);
  }
);
