export type ListingType = "wanted" | "available";

export type ListingStatus =
  | "pending"
  | "active"
  | "rejected"
  | "expired"
  | "closed"
  | "sold"
  | "hidden";

export type ListingOwnerSummary = {
  id: string;
  name: string | null;
  email: string;
  emailVerified: boolean | null;
  image: string | null;
  companyName: string | null;
  phone: string | null;
  role: string | null;
  banned: boolean | null;
  createdAt: Date;
};

export type AdminListingRow = ListingRow & {
  user: ListingOwnerSummary | null;
};

export type ListingStatusHistoryEntry = {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  reason: string | null;
  createdAt: Date;
  changedBy: { id: string; name: string | null; email: string } | null;
};

export type AdminListingDetail = ListingRow & {
  reviewedAt: Date | null;
  moderationNotes: string | null;
  user: (ListingOwnerSummary & { _count: { listings: number } }) | null;
  reviewedBy: { id: string; name: string | null; email: string } | null;
  statusHistory: ListingStatusHistoryEntry[];
  _count: { conversations: number };
  conversations: { id: string }[];
};

export type ListingRow = {
  id: string;
  userId: string;
  type: string;
  title: string;
  description: string;
  category: string;
  quantity: string;
  location: string;
  durationDays: number;
  anonymous: boolean;
  status: string;
  rejectionReason: string | null;
  expiresAt: Date | null;
  views: number;
  inquiries: number;
  qualityStandard: string | null;
  deliveryTimeline: string | null;
  preferredRegion: string | null;
  budgetRange: string | null;
  technicalDocument: string | null;
  images: string[];
  price: string | null;
  currency: string | null;
  moq: string | null;
  certifications: string | null;
  incoterms: string | null;
  originCountry: string | null;
  deliveryOptions: string | null;
  technicalSpecs: string | null;
  customFields: unknown;
  countryCode: string | null;
  regionSlug: string | null;
  citySlug: string | null;
  createdAt: Date;
  updatedAt: Date;
};
