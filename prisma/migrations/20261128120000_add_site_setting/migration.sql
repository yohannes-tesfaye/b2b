-- Additive only: one new table for site-wide admin switches.
CREATE TABLE "site_setting" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" TEXT,

    CONSTRAINT "site_setting_pkey" PRIMARY KEY ("key")
);

CREATE INDEX "site_setting_updatedById_idx" ON "site_setting"("updatedById");

ALTER TABLE "site_setting"
    ADD CONSTRAINT "site_setting_updatedById_fkey"
    FOREIGN KEY ("updatedById") REFERENCES "user"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

-- Default keeps the current behaviour (new listings go live immediately)
-- until an admin flips the switch.
INSERT INTO "site_setting" ("key", "value", "updatedAt")
VALUES ('requireListingApproval', 'false', CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;
