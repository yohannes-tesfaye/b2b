-- Additive only: record when a user accepted the current terms version.
ALTER TABLE "user"
    ADD COLUMN "termsAcceptedAt" TIMESTAMP(3),
    ADD COLUMN "termsVersion" TEXT;
