import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { PublicProfileHeader } from "@/components/profile/PublicProfileHeader";
import { ListingGrid } from "@/components/profile/ListingGrid";
import { MerchantRating } from "@/components/profile/MerchantRating";
import { ReviewList, type ReviewItem } from "@/components/profile/ReviewList";
import { effectiveStatus } from "@/lib/listings";
import { getFollowState } from "@/utils/social/actions";
import { getMerchantRating } from "@/utils/reviews/actions";

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const currentUser = await getCurrentUser();
  const isOwner = currentUser?.id === userId;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      companyName: true,
      phone: true,
      website: true,
      country: true,
      industry: true,
      companySize: true,
      bio: true,
      verified: true,
      createdAt: true,
    },
  });

  if (!user) notFound();

  // Social layer: rating summary, written reviews and the viewer's follow state.
  const [ratingSummary, reviews, followState] = await Promise.all([
    getMerchantRating(userId),
    prisma.merchantReview
      .findMany({
        where: { merchantId: userId, comment: { not: "" } },
        orderBy: { createdAt: "desc" },
        take: 6,
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          author: {
            select: { name: true, companyName: true, image: true },
          },
        },
      })
      .catch(() => []),
    getFollowState(userId).catch(() => ({
      isFollowing: false,
      followerCount: 0,
      isSignedIn: Boolean(currentUser),
    })),
  ]);

  // Fetch listings based on viewer role
  const listings = await prisma.listing.findMany({
    where: {
      userId,
      // Anonymous listings never appear on the public company profile, since
      // that page would immediately reveal the owner.
      ...(isOwner ? {} : { status: "active", anonymous: false }),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      type: true,
      status: true,
      anonymous: true,
      category: true,
      images: true,
      location: true,
      price: true,
      currency: true,
      budgetRange: true,
      quantity: true,
      originCountry: true,
      countryCode: true,
      views: true,
      inquiries: true,
      createdAt: true,
      expiresAt: true,
    },
  });

  // Split into active vs private for owner view
  const activeListings = listings.filter(
    (l) => effectiveStatus(l) === "active"
  );
  const privateListings = isOwner
    ? listings.filter((l) => effectiveStatus(l) !== "active")
    : [];

  const activeCount = activeListings.length;
  const totalCount = listings.length;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 lg:py-8">
      <PublicProfileHeader
        user={user}
        isOwner={isOwner}
        activeCount={activeCount}
        totalCount={totalCount}
        rating={{ average: ratingSummary.average, count: ratingSummary.count }}
        follow={followState}
      />

      {/* Mobile order: hero → listings → reviews. First in the DOM wins there,
          while the two-column grid puts the listings beside the reviews card. */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0">
          <ListingGrid
            listings={activeListings}
            isOwner={isOwner}
            showFilters
            sellerVerified={user.verified}
            sellerId={user.id}
          />

          {isOwner && privateListings.length > 0 ? (
            <div className="mt-8">
              <ListingGrid
                listings={privateListings}
                isPrivate
                isOwner={isOwner}
                showFilters={false}
              />
            </div>
          ) : null}
        </div>

        <aside className="min-w-0 lg:sticky lg:top-24">
          <MerchantRating
            merchantId={user.id}
            summary={ratingSummary}
            isOwner={isOwner}
            isSignedIn={Boolean(currentUser)}
          >
            <ReviewList reviews={reviews as ReviewItem[]} />
          </MerchantRating>
        </aside>
      </div>
    </div>
  );
}
