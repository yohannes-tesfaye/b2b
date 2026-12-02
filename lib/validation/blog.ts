import { z } from "zod";
import { BLOG_CATEGORIES } from "@/lib/config/blog-posts";

/**
 * Blog post input shared by the editor form and the server actions.
 * `coverImage` accepts an uploaded image path (`/api/blog-images/...`), an
 * absolute URL, or empty.
 */

const coverImage = z
  .string()
  .trim()
  .max(2_000)
  .refine(
    (value) =>
      value === "" ||
      value.startsWith("/") ||
      /^https?:\/\//i.test(value) ||
      value.startsWith("data:image/"),
    { message: "Use an uploaded image or an https:// link." }
  );

export const blogPostSchema = z.object({
  title: z.string().trim().min(4, "Give the post a title.").max(160),
  slug: z
    .string()
    .trim()
    .min(3, "The slug needs at least 3 characters.")
    .max(80)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and single hyphens."
    ),
  excerpt: z.string().trim().max(400, "Keep the excerpt under 400 characters."),
  body: z.string().trim().min(1, "The post body cannot be empty.").max(200_000),
  coverImage,
  category: z
    .string()
    .trim()
    .min(1, "Pick a category.")
    .max(40)
    .default(BLOG_CATEGORIES[0]),
  authorName: z.string().trim().min(1, "Add an author name.").max(80),
  tags: z
    .array(z.string().trim().min(1).max(30))
    .max(12, "Use up to 12 tags.")
    .default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  /** `yyyy-mm-dd`; empty means "now" when the post is published. */
  publishedAt: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-01-31.")
    .optional()
    .or(z.literal("")),
});

export type BlogPostInput = z.infer<typeof blogPostSchema>;
