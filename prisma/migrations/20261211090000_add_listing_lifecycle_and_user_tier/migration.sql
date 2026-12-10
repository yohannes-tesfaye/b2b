-- AlterTable: additive columns only (no drops/renames)
ALTER TABLE "listing" ADD COLUMN "reminderSentAt" TIMESTAMP(3);
ALTER TABLE "listing" ADD COLUMN "expiryNoticeSentAt" TIMESTAMP(3);

ALTER TABLE "user" ADD COLUMN "tier" TEXT NOT NULL DEFAULT 'free';

-- CreateIndex
CREATE INDEX "listing_status_expiresAt_idx" ON "listing"("status", "expiresAt");
CREATE INDEX "listing_userId_status_idx" ON "listing"("userId", "status");

-- Backfill: give active listings with no expiry a 30-day window from now.
-- (Safe default; renewal period is platform-configurable via SiteSetting.)
UPDATE "listing"
SET "expiresAt" = NOW() + INTERVAL '30 days'
WHERE "status" = 'active' AND "expiresAt" IS NULL;
