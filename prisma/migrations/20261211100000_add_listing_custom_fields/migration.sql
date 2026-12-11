-- AlterTable: additive column only (no drops/renames)
ALTER TABLE "listing" ADD COLUMN "customFields" JSONB NOT NULL DEFAULT '[]'::jsonb;
