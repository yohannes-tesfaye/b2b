import { prisma } from "@/lib/prisma";

/**
 * Serves uploaded blog images. Bytes live in `blog_image` because the project
 * has no blob store; the response is immutable and cached for a year, since an
 * image id never changes its content.
 */
export async function GET(
  _request: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;

  if (!id || id.length > 64) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const image = await prisma.blogImage.findUnique({
      where: { id },
      select: { data: true, mimeType: true },
    });

    if (!image) return new Response("Not found", { status: 404 });

    const body = new Uint8Array(image.data);

    return new Response(body, {
      headers: {
        "Content-Type": image.mimeType || "image/jpeg",
        "Content-Length": String(body.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("[blog-images] read failed", error);
    return new Response("Server error", { status: 500 });
  }
}
