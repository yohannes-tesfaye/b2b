-- Additive only: merchant following, in-app notifications, merchant reviews,
-- newsletter list, contact inbox and the editorial blog.

-- Follow a merchant -------------------------------------------------------
CREATE TABLE "follow" (
    "id" TEXT NOT NULL,
    "followerId" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "notify" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "follow_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "follow_followerId_merchantId_key" ON "follow"("followerId", "merchantId");
CREATE INDEX "follow_followerId_idx" ON "follow"("followerId");
CREATE INDEX "follow_merchantId_createdAt_idx" ON "follow"("merchantId", "createdAt");

-- Notifications -----------------------------------------------------------
CREATE TABLE "notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL DEFAULT '',
    "href" TEXT,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "notification_userId_createdAt_idx" ON "notification"("userId", "createdAt");
CREATE INDEX "notification_userId_readAt_idx" ON "notification"("userId", "readAt");

-- Merchant reviews --------------------------------------------------------
CREATE TABLE "merchant_review" (
    "id" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "merchant_review_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "merchant_review_merchantId_authorId_key" ON "merchant_review"("merchantId", "authorId");
CREATE INDEX "merchant_review_merchantId_createdAt_idx" ON "merchant_review"("merchantId", "createdAt");

-- Newsletter --------------------------------------------------------------
CREATE TABLE "newsletter_subscriber" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'en',
    "source" TEXT NOT NULL DEFAULT 'footer',
    "status" TEXT NOT NULL DEFAULT 'subscribed',
    "confirmToken" TEXT,
    "confirmedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "newsletter_subscriber_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "newsletter_subscriber_email_key" ON "newsletter_subscriber"("email");
CREATE INDEX "newsletter_subscriber_status_createdAt_idx" ON "newsletter_subscriber"("status", "createdAt");

-- Contact inbox -----------------------------------------------------------
CREATE TABLE "contact_message" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "userId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'new',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_message_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "contact_message_status_createdAt_idx" ON "contact_message"("status", "createdAt");

-- Blog --------------------------------------------------------------------
CREATE TABLE "blog_post" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL DEFAULT '',
    "body" TEXT NOT NULL,
    "coverImage" TEXT,
    "category" TEXT NOT NULL DEFAULT 'trade',
    "authorName" TEXT NOT NULL DEFAULT 'Ethio Trade',
    "authorId" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "blog_post_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "blog_post_slug_key" ON "blog_post"("slug");
CREATE INDEX "blog_post_published_publishedAt_idx" ON "blog_post"("published", "publishedAt");

-- Foreign keys ------------------------------------------------------------
ALTER TABLE "follow"
    ADD CONSTRAINT "follow_followerId_fkey"
    FOREIGN KEY ("followerId") REFERENCES "user"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "follow"
    ADD CONSTRAINT "follow_merchantId_fkey"
    FOREIGN KEY ("merchantId") REFERENCES "user"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "notification"
    ADD CONSTRAINT "notification_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "user"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "merchant_review"
    ADD CONSTRAINT "merchant_review_merchantId_fkey"
    FOREIGN KEY ("merchantId") REFERENCES "user"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "merchant_review"
    ADD CONSTRAINT "merchant_review_authorId_fkey"
    FOREIGN KEY ("authorId") REFERENCES "user"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "contact_message"
    ADD CONSTRAINT "contact_message_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "user"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "blog_post"
    ADD CONSTRAINT "blog_post_authorId_fkey"
    FOREIGN KEY ("authorId") REFERENCES "user"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
