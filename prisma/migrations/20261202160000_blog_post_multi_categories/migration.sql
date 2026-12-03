-- Give each post several categories (the editor is a multi-select).
-- Existing single values are carried over before the old column is dropped.

ALTER TABLE "blog_post" ADD COLUMN "categories" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

UPDATE "blog_post"
SET "categories" = ARRAY["category"]
WHERE "category" IS NOT NULL AND "category" <> '';

ALTER TABLE "blog_post" DROP COLUMN "category";

CREATE INDEX "blog_post_categories_idx" ON "blog_post" USING GIN ("categories");
