/**
 * Blog content.
 *
 * Articles live in the `blog_post` table once seeded (`npm run seed:blog`),
 * but this file is the fallback used when the database is unreachable or the
 * table is still empty. Keeping the copy here means the marketing pages never
 * render an empty blog.
 *
 * Supported markdown subset: paragraphs (blank-line separated), `## ` headings,
 * `- ` list items, `> ` quotes and **bold** / [text](url) inline.
 */

/** Shown on cards whose post has no uploaded cover image yet. */
export const BLOG_COVER_PLACEHOLDER = "/blog-placeholder.svg";

/** Cover image for a post, falling back to the shared placeholder. */
export function blogCoverImage(coverImage?: string | null) {
  return coverImage?.trim() ? coverImage : BLOG_COVER_PLACEHOLDER;
}

export type BlogPostSeed = {
  slug: string;
  title: string;
  excerpt: string;
  categories: string[];
  authorName: string;
  tags: string[];
  featured?: boolean;
  publishedAt: string;
  body: string;
};

export const BLOG_CATEGORIES = [
  "sourcing",
  "logistics",
  "compliance",
  "market",
] as const;

export const BLOG_POSTS: BlogPostSeed[] = [
  {
    slug: "how-to-source-from-ethiopian-manufacturers",
    title: "How to source from Ethiopian manufacturers without a middleman",
    excerpt:
      "A practical first-contact checklist: what to ask for, which documents to expect, and how to compare quotes across factories.",
    categories: ["sourcing"],
    authorName: "Ethio Trade",
    tags: ["sourcing", "suppliers", "negotiation"],
    featured: true,
    publishedAt: "2026-01-12",
    body: `Ethiopia's manufacturing base is broad — textiles and garments in Hawassa and Adama, leather goods around Modjo, food processing in Addis Ababa and Oromia. Finding the right factory is the hard part; buying directly is the rewarding one.

## Start with the production question

Before price, ask what the factory actually produces in-house. Many suppliers broker goods they do not make, which hides quality risk and inflates the margin. Ask for:

- the production line and monthly capacity
- the percentage of the order that is subcontracted
- two recent buyers you may contact

## Documents a serious supplier will send

A factory ready for export will share a business licence, TIN certificate, and — where the product requires it — an export licence and test reports. If a supplier stalls on documents at the quote stage, expect the same at shipment.

## Compare quotes on landed cost, not unit price

Freight, packaging, duty and financing matter as much as the unit price. Normalise every quote to **cost per unit delivered to your warehouse** before deciding.

> A cheap quote with vague packaging terms is usually the most expensive option.

## Keep the first order small

Order a sample batch, inspect it, then scale. Repeat business beats a perfect first price, and it builds the relationship that gets you priority when capacity tightens.`,
  },
  {
    slug: "incoterms-explained-for-ethiopian-traders",
    title: "Incoterms explained for Ethiopian importers and exporters",
    excerpt:
      "FOB, CIF, EXW and DAP decide who pays for freight, insurance and risk. Here is the short version you can use in a quote.",
    categories: ["logistics"],
    authorName: "Ethio Trade",
    tags: ["incoterms", "shipping", "djibouti"],
    publishedAt: "2026-01-06",
    body: `Most goods moving in and out of Ethiopia pass through Djibouti. Whoever books that leg carries the risk, so pin the Incoterm in writing before the proforma invoice.

## The four you will actually use

- **EXW** – buyer collects at the factory gate. Cheapest quote, most work for you.
- **FOB** – seller clears export and loads at the port. The usual wholesale default.
- **CIF** – seller pays freight and insurance to your port. Convenient, but you rarely see the freight breakdown.
- **DAP** – seller delivers to your address, duty unpaid. Best for small, high-value cargo.

## Practical rules of thumb

Ask for an FOB price even when you buy CIF — the difference tells you whether the freight quote is fair. For first shipments, never accept a term where the seller books freight without sharing the invoice.

**Always name the port** in the quote, not just the country. "CIF Djibouti" and "CIF Berbera" are different routes with different lead times.`,
  },
  {
    slug: "coffee-export-documentation-checklist",
    title: "Coffee export documentation: the 2026 checklist",
    excerpt:
      "Export licence, quality certificate, ICO marks and bank paperwork — the documents that hold up an Ethiopian coffee shipment.",
    categories: ["compliance"],
    authorName: "Ethio Trade",
    tags: ["coffee", "export", "documents"],
    publishedAt: "2025-12-18",
    body: `Coffee is Ethiopia's most regulated export and the one where paperwork most often delays payment. Build the file before the container is booked.

## Before the lot is sold

- Export licence valid for the season
- Quality and grade certificate from the inspection authority
- ICO marks issued for the lot
- Warehouse receipt matching the lot reference

## At shipment

Commercial invoice, packing list, bill of lading, certificate of origin and the phytosanitary certificate travel together. A single mismatch in weights between the packing list and the bill of lading is enough to hold the container at the port.

## Payment

Confirm the letter of credit terms against the documents you can actually produce. Where a term is impossible, negotiate it now, not at the port.

> Keep one owner for the document file. Split responsibility is how documents go missing.`,
  },
  {
    slug: "ethiopia-b2b-market-outlook-2026",
    title: "What buyers are asking for in 2026",
    excerpt:
      "Sourcing trends from the listings and inquiries on Ethio Trade: smaller first orders, faster response times and stronger document requirements.",
    categories: ["market"],
    authorName: "Ethio Trade",
    tags: ["market", "trends", "buyers"],
    publishedAt: "2025-12-02",
    body: `Three patterns stand out in the inquiries Ethiopian buyers sent through the marketplace over the last twelve months.

## Smaller first orders

Average first-order quantities dropped, while repeat-order rates rose. Buyers trial a supplier with a small lot before committing to a season.

## Response time is the deciding factor

Sellers replying within a business day win the conversation far more often than the cheapest quote does. Timezone overlap matters for Gulf and European buyers.

## Documents decide the shortlist

Certifications, test reports and clear Incoterms now appear in the first message rather than the fifth. Sellers who publish them on their listing start two steps ahead.

**The takeaway:** list your capabilities and documents, answer fast, and let the small first order do the selling.`,
  },
];
