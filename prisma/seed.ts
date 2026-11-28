import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

function resolveSchema(): string {
  if (process.env.DATABASE_SCHEMA) return process.env.DATABASE_SCHEMA;
  try {
    return new URL(process.env.DATABASE_URL || "").searchParams.get("schema") || "public";
  } catch {
    return "public";
  }
}

const adapter = new PrismaPg(process.env.DATABASE_URL || "", { schema: resolveSchema() });
const prisma = new PrismaClient({ adapter });

type DummyUser = {
  name: string;
  email: string;
  role: string;
  banned: boolean;
  banReason?: string;
  companyName: string;
  country: string;
  industry: string;
  companySize: string;
};

const dummyUsers: DummyUser[] = [
  { name: "Alice Admin", email: "alice.admin@example.com", role: "admin", banned: false, companyName: "TradeHub HQ", country: "US", industry: "electronics", companySize: "51-200" },
  { name: "Super Sam", email: "sam.super@example.com", role: "superadmin", banned: false, companyName: "TradeHub HQ", country: "US", industry: "electronics", companySize: "51-200" },
  { name: "Bob Buyer", email: "bob.buyer@example.com", role: "buyer", banned: false, companyName: "Bob Co", country: "DE", industry: "machinery", companySize: "11-50" },
  { name: "Sara Supplier", email: "sara.supplier@example.com", role: "supplier", banned: false, companyName: "Sara Goods", country: "CN", industry: "textiles", companySize: "201-500" },
  { name: "Charlie TSP", email: "charlie.tsp@example.com", role: "trade-service-provider", banned: false, companyName: "Charlie Logistics", country: "IN", industry: "automotive", companySize: "1-10" },
  { name: "Diana Buyer", email: "diana.buyer@example.com", role: "buyer", banned: true, banReason: "Spam / abuse", companyName: "Diana Imports", country: "FR", industry: "agriculture", companySize: "1-10" },
  { name: "Evan Supplier", email: "evan.supplier@example.com", role: "supplier", banned: false, companyName: "Evan Exports", country: "BR", industry: "agriculture", companySize: "500+" },
  { name: "Fiona Buyer", email: "fiona.buyer@example.com", role: "buyer", banned: false, companyName: "Fiona Trading", country: "UK", industry: "other", companySize: "11-50" },
];

type DummyListing = {
  id: string;
  userId: string;
  type: "available" | "wanted";
  title: string;
  description: string;
  category: string;
  quantity: string;
  location: string;
  durationDays: number;
  price?: string;
  currency?: string;
};

const dummyListings: DummyListing[] = [
  { id: "seed_listing_coffee", userId: "seed_sara_supplier", type: "available", title: "Premium Ethiopian Arabica Coffee Beans — Grade 1", description: "Specialty-grade washed Arabica coffee beans sourced from Yirgacheffe highlands. Hand-picked, sun-dried, and sorted for export.", category: "food-beverage", quantity: "5000 kg", location: "Addis Ababa, Ethiopia", durationDays: 60, price: "4.50", currency: "USD" },
  { id: "seed_listing_sesame", userId: "seed_evan_supplier", type: "available", title: "Organic White Sesame Seeds — Humera Type", description: "Clean, sorted white sesame seeds from Humera, suitable for oil extraction and confectionery.", category: "agriculture", quantity: "20 MT", location: "Humera, Ethiopia", durationDays: 45, price: "1200", currency: "USD" },
  { id: "seed_listing_copper", userId: "seed_charlie_tsp", type: "available", title: "Industrial Grade Copper Wire - Annual Contract", description: "High-conductivity copper wire spools for manufacturing and electrical applications.", category: "electronics", quantity: "1000 spools", location: "Mumbai, India", durationDays: 90, price: "1900", currency: "USD" },
  { id: "seed_listing_tires", userId: "seed_bob_buyer", type: "wanted", title: "Wanted: Export-Grade Green Coffee (MT)", description: "Buyer seeking export-grade green coffee beans, MT quantities, steady supply.", category: "food-beverage", quantity: "10 MT", location: "Hamburg, Germany", durationDays: 30 },
  { id: "seed_listing_teff", userId: "seed_fiona_buyer", type: "wanted", title: "Looking for Teff Flour — Wholesale Bags", description: "Wholesale buyer looking for ivory teff flour in 25kg bags.", category: "food-beverage", quantity: "5 MT", location: "London, UK", durationDays: 30 },
  { id: "seed_listing_mango", userId: "seed_evan_supplier", type: "available", title: "Fresh Mangoes — Kent Variety Pallets", description: "Fresh Kent mangoes packed in pallets for export.", category: "agriculture", quantity: "200 pallets", location: "Dire Dawa, Ethiopia", durationDays: 14, price: "8", currency: "USD" },
];

async function main() {
  for (const u of dummyUsers) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (existing) {
      await prisma.user.update({ where: { email: u.email }, data: { ...u, emailVerified: true } });
    } else {
      await prisma.user.create({
        data: {
          id: "seed_" + u.email.split("@")[0].replace(/[^a-z0-9]/gi, "_"),
          ...u,
          emailVerified: true,
        },
      });
    }
  }
  console.log(`Seeded ${dummyUsers.length} users.`);

  const now = new Date();
  for (const l of dummyListings) {
    const expiresAt = new Date(now.getTime() + l.durationDays * 24 * 60 * 60 * 1000);
    const existing = await prisma.listing.findUnique({ where: { id: l.id } });
    if (existing) {
      await prisma.listing.update({
        where: { id: l.id },
        data: {
          type: l.type,
          title: l.title,
          description: l.description,
          category: l.category,
          quantity: l.quantity,
          location: l.location,
          durationDays: l.durationDays,
          price: l.price ?? null,
          currency: l.currency ?? null,
          status: "active",
          expiresAt,
        },
      });
    } else {
      await prisma.listing.create({
        data: {
          id: l.id,
          userId: l.userId,
          type: l.type,
          title: l.title,
          description: l.description,
          category: l.category,
          quantity: l.quantity,
          location: l.location,
          durationDays: l.durationDays,
          price: l.price ?? null,
          currency: l.currency ?? null,
          status: "active",
          expiresAt,
        },
      });
    }
  }
  console.log(`Seeded ${dummyListings.length} listings.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
