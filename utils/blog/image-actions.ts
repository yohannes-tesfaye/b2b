"use server";

import { requireAdminUser } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

/**
 * Blog image uploads. The browser resizes the file to a sane width before
 * sending it, so this only has to enforce the hard limits and store the bytes.
 */

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB after the client-side resize
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

export type UploadBlogImageResult =
  | { status: "success"; id: string; url: string }
  | { status: "error"; message: string };

export async function uploadBlogImage(
  formData: FormData
): Promise<UploadBlogImageResult> {
  try {
    await requireAdminUser();
  } catch {
    return { status: "error", message: "You do not have permission to upload images." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", message: "Choose an image file first." };
  }

  if (!ALLOWED_MIME.has(file.type)) {
    return { status: "error", message: "Use a JPG, PNG or WebP image." };
  }

  if (file.size > MAX_BYTES) {
    return {
      status: "error",
      message: "That image is larger than 4 MB. Try a smaller one.",
    };
  }

  const width = Number(formData.get("width"));
  const height = Number(formData.get("height"));
  const alt = String(formData.get("alt") ?? "").slice(0, 200);

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());

    const created = await prisma.blogImage.create({
      data: {
        mimeType: file.type,
        data: bytes,
        width: Number.isFinite(width) && width > 0 ? Math.round(width) : null,
        height: Number.isFinite(height) && height > 0 ? Math.round(height) : null,
        alt,
      },
      select: { id: true },
    });

    return {
      status: "success",
      id: created.id,
      url: `/api/blog-images/${created.id}`,
    };
  } catch (error) {
    console.error("[blog-images] upload failed", error);
    return { status: "error", message: "Upload failed. Please try again." };
  }
}

/**
 * Deletes uploaded images that no post references any more. Best effort: an
 * orphaned row is harmless, a deleted live image is not, so this only removes
 * ids that are absent from every post body and cover.
 */
export async function deleteUnusedBlogImages(ids: string[]) {
  const unique = Array.from(new Set(ids.filter(Boolean)));
  if (!unique.length) return;

  try {
    const posts = await prisma.blogPost.findMany({
      select: { body: true, coverImage: true },
    });

    const haystack = posts
      .map((post) => `${post.coverImage ?? ""}\n${post.body}`)
      .join("\n");

    const unused = unique.filter((id) => !haystack.includes(`/api/blog-images/${id}`));
    if (!unused.length) return;

    await prisma.blogImage.deleteMany({ where: { id: { in: unused } } });
  } catch (error) {
    console.warn("[blog-images] orphan cleanup failed", error);
  }
}
