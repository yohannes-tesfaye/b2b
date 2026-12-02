import { requireAdmin } from "@/lib/dashboard-access";
import { getAdminBlogCategories } from "@/lib/admin-blog";
import { BlogEditor } from "@/components/dashboard/blog/blog-editor";
import { BLOG_CATEGORIES } from "@/lib/config/blog-posts";

export default async function NewBlogPostPage() {
  const admin = await requireAdmin();
  const dbCategories = await getAdminBlogCategories();

  const categories = Array.from(
    new Set([...BLOG_CATEGORIES, ...dbCategories])
  ).sort();

  return (
    <BlogEditor
      categories={categories}
      initial={{
        title: "",
        slug: "",
        excerpt: "",
        body: "",
        coverImage: "",
        category: BLOG_CATEGORIES[0],
        authorName: admin.name || admin.email || "Ethio Trade",
        tags: [],
        featured: false,
        published: false,
        publishedAt: new Date().toISOString().slice(0, 10),
      }}
    />
  );
}
