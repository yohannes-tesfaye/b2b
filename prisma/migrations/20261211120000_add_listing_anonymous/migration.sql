-- Additive column only: existing listings stay normal (company profile visible).
ALTER TABLE "listing" ADD COLUMN "anonymous" BOOLEAN NOT NULL DEFAULT false;
