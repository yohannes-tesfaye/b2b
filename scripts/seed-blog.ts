/**
 * Seeds the editorial blog from lib/config/blog-posts.ts.
 *
 * Safe to run repeatedly (upsert by slug):
 *   npx tsx scripts/seed-blog.ts
 *
 * The /blog pages fall back to the same content when the table is empty, so
 * running this only makes the posts editable and admin-owned.
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { BLOG_POSTS } from "../lib/config/blog-posts";

function resolveSchema(): string {
  if (process.env.DATABASE_SCHEMA) return process.env.DATABASE_SCHEMA;
  try {
    return new URL(process.env.DATABASE_URL || "").searchParams.get("schema") || "public";
  } catch {
    return "public";
  }
}

const adapter = new PrismaPg(process.env.DATABASE_URL || "", {
  schema: resolveSchema(),
});
const prisma = new PrismaClient({ adapter });

async function main() {
  let created = 0;
  let updated = 0;

  for (const post of BLOG_POSTS) {
    const publishedAt = new Date(`${post.publishedAt}T09:00:00.000Z`);
    const data = {
      title: post.title,
      excerpt: post.excerpt,
      body: post.body,
      categories: post.categories,
      authorName: post.authorName,
      tags: post.tags,
      featured: post.featured ?? false,
      published: true,
      publishedAt,
    };

    const existing = await prisma.blogPost.findUnique({
      where: { slug: post.slug },
      select: { id: true },
    });

    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      create: { slug: post.slug, ...data },
      update: data,
    });

    if (existing) updated += 1;
    else created += 1;
  }

  console.log(`[blog] seeded ${BLOG_POSTS.length} posts (${created} new, ${updated} updated)`);
}

main()
  .catch((error) => {
    console.error("[blog] seed failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
