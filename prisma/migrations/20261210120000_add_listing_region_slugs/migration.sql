-- AlterTable
ALTER TABLE "listing" ADD COLUMN "regionSlug" TEXT;
ALTER TABLE "listing" ADD COLUMN "citySlug" TEXT;

-- CreateIndex
CREATE INDEX "listing_status_type_regionSlug_createdAt_idx" ON "listing"("status", "type", "regionSlug", "createdAt");

-- CreateIndex
CREATE INDEX "listing_status_regionSlug_category_createdAt_idx" ON "listing"("status", "regionSlug", "category", "createdAt");
