-- Blog images: covers and inline figures uploaded from the blog editor.
-- Bytes live in the database because the project has no blob store; the
-- `/api/blog-images/[id]` route serves them with a long cache header.

CREATE TABLE "blog_image" (
    "id" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL DEFAULT 'image/jpeg',
    "data" BYTEA NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "alt" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blog_image_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "blog_image_createdAt_idx" ON "blog_image"("createdAt");
