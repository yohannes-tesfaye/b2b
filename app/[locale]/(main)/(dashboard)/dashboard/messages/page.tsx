import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dashboard-access";
import { MessagesPageClient } from "@/components/inquiries/MessagesPageClient";

type SearchParams = Promise<{ filter?: string }>;

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const filter = sp.filter ?? "all";
  const base = "/dashboard";

  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [{ buyerId: user.id }, { sellerId: user.id }],
    },
    orderBy: { lastMessageAt: "desc" },
    include: {
      listing: {
        select: { id: true, title: true, category: true, anonymous: true },
      },
      buyer: { select: { id: true, name: true, companyName: true, image: true } },
      seller: { select: { id: true, name: true, companyName: true, image: true } },
    },
  });

  // A buyer talking about an anonymous listing must not see the seller's
  // company in the inbox. The seller's own view is left untouched.
  const conversationsForViewer = conversations.map((conversation) => {
    const counterpartAnonymous =
      conversation.listing.anonymous && conversation.buyerId === user.id;
    return {
      ...conversation,
      counterpartAnonymous,
      seller: counterpartAnonymous
        ? { ...conversation.seller, name: null, companyName: null, image: null }
        : conversation.seller,
    };
  });

  return (
    <MessagesPageClient
      conversations={JSON.parse(JSON.stringify(conversationsForViewer))}
      userId={user.id}
      base={base}
      initialFilter={filter}
    />
  );
}
