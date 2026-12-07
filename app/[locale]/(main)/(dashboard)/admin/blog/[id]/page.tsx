import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/dashboard-access";
import {
  getAdminBlogCategories,
  getAdminBlogPost,
  getAdminBlogTags,
} from "@/lib/admin-blog";
import { BlogEditor } from "@/components/dashboard/blog/blog-editor";
import { BLOG_CATEGORIES } from "@/lib/config/blog-posts";

type Params = Promise<{ locale: string; id: string }>;

export default async function EditBlogPostPage({ params }: { params: Params }) {
  await requireAdmin();
  const { id } = await params;
  const [post, dbCategories, tagSuggestions] = await Promise.all([
    getAdminBlogPost(id),
    getAdminBlogCategories(),
    getAdminBlogTags(),
  ]);

  if (!post) notFound();

  const categories = Array.from(
    new Set([...BLOG_CATEGORIES, ...dbCategories, ...post.categories])
  ).sort();

  const updatedAt = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(post.updatedAt);

  return (
    <BlogEditor
      categories={categories}
      tagSuggestions={tagSuggestions}
      initial={{
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        body: post.body,
        coverImage: post.coverImage ?? "",
        categories: post.categories,
        authorName: post.authorName,
        tags: post.tags,
        featured: post.featured,
        published: post.published,
        publishedAt: post.publishedAt,
        updatedAt,
      }}
    />
  );
}
