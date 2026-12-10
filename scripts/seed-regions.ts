import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { buildListingSearchText } from "../lib/search";
import { getEthiopiaRegion, getEthiopiaCity, formatEthiopiaLocation } from "../lib/config/ethiopia-locations";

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

type SeedListing = {
  id: string;
  userId: string;
  type: "available" | "wanted";
  title: string;
  description: string;
  category: string;
  quantity: string;
  regionSlug: string;
  citySlug?: string;
  durationDays: number;
  price?: string;
  currency?: string;
};

const IMG: Record<string, string> = {
  coffee: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&auto=format&fit=crop&q=80",
  grain: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&auto=format&fit=crop&q=80",
  textile: "https://images.unsplash.com/photo-1528459061998-56fd57ad86e3?w=800&auto=format&fit=crop&q=80",
  machinery: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80",
  chemicals: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&auto=format&fit=crop&q=80",
  electronics: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80",
  produce: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800&auto=format&fit=crop&q=80",
};

const SUPPLIER = "seed_region_supplier";
const BUYER = "seed_region_buyer";

const amharaCities = ["gondar", "bahir-dar", "dessie"] as const;
const amharaCategories = ["food-beverage", "agriculture", "textiles", "chemicals", "machinery", "electronics"] as const;
const amharaNames = [
  "Premium Teff Grain Lot",
  "Organic Sesame Seeds",
  "Ethiopian Honey Bulk",
  "Chickpeas Export Grade",
  "Wheat Flour Wholesale",
  "Leather Hides Processed",
];

const amharaAvailable: SeedListing[] = Array.from({ length: 26 }, (_, i) => {
  const citySlug = amharaCities[i % amharaCities.length];
  const category = amharaCategories[i % amharaCategories.length];
  const n = i + 1;
  return {
    id: `seed_region_amhara_supply_${String(n).padStart(2, "0")}`,
    userId: SUPPLIER,
    type: "available",
    title: `${amharaNames[i % amharaNames.length]} — Amhara #${n}`,
    description: `Quality ${category} supply from Amhara region. Verified seller, ready for bulk orders and repeat contracts. Lot ${n}.`,
    category,
    quantity: [`${(n + 1) * 100} kg`, `${n + 2} MT`, `${(n + 1) * 50} units`][i % 3],
    regionSlug: "amhara",
    citySlug,
    durationDays: 30 + (i % 20),
    price: String(100 + n * 5),
    currency: "ETB",
  };
});

const listings: SeedListing[] = [
  ...amharaAvailable,
  { id: "seed_region_amhara_demand_01", userId: BUYER, type: "wanted", title: "Wanted: Bulk Teff for Processing", description: "Looking for consistent teff supply for flour processing plant.", category: "agriculture", quantity: "10 MT", regionSlug: "amhara", citySlug: "gondar", durationDays: 30 },
  { id: "seed_region_amhara_demand_02", userId: BUYER, type: "wanted", title: "Wanted: Packaging Materials", description: "Need packaging materials for food exports.", category: "services", quantity: "5000 units", regionSlug: "amhara", citySlug: "bahir-dar", durationDays: 21 },

  { id: "seed_region_oromia_supply_01", userId: SUPPLIER, type: "available", title: "Adama Wheat Grain — Bulk", description: "Clean wheat grain from Adama farms, ready for wholesale.", category: "agriculture", quantity: "25 MT", regionSlug: "oromia", citySlug: "adama", durationDays: 45, price: "3200", currency: "ETB" },
  { id: "seed_region_oromia_supply_02", userId: SUPPLIER, type: "available", title: "Jimma Coffee Beans — Washed", description: "Washed Jimma coffee beans, export-ready grade.", category: "food-beverage", quantity: "8 MT", regionSlug: "oromia", citySlug: "jimma", durationDays: 60, price: "450", currency: "ETB" },
  { id: "seed_region_oromia_supply_03", userId: SUPPLIER, type: "available", title: "Bishoftu Dairy Equipment", description: "Stainless dairy processing equipment, lightly used.", category: "machinery", quantity: "3 units", regionSlug: "oromia", citySlug: "bishoftu", durationDays: 30, price: "85000", currency: "ETB" },
  { id: "seed_region_oromia_demand_01", userId: BUYER, type: "wanted", title: "Wanted: Maize Supply Contract", description: "Seeking maize suppliers for animal feed factory.", category: "agriculture", quantity: "50 MT", regionSlug: "oromia", citySlug: "adama", durationDays: 40 },

  { id: "seed_region_addis_supply_01", userId: SUPPLIER, type: "available", title: "Industrial Chemicals — Cleaning Agents", description: "Bulk cleaning chemicals for manufacturing and hospitality.", category: "chemicals", quantity: "2000 L", regionSlug: "addis-ababa", citySlug: "addis-ababa", durationDays: 30, price: "150", currency: "ETB" },
  { id: "seed_region_addis_supply_02", userId: SUPPLIER, type: "available", title: "Office Electronics & Printers", description: "New printers and office electronics, warranty included.", category: "electronics", quantity: "50 units", regionSlug: "addis-ababa", citySlug: "addis-ababa", durationDays: 25, price: "12000", currency: "ETB" },
  { id: "seed_region_addis_demand_01", userId: BUYER, type: "wanted", title: "Wanted: Construction Rebar", description: "Rebar needed for housing project, scheduled delivery.", category: "machinery", quantity: "100 MT", regionSlug: "addis-ababa", citySlug: "addis-ababa", durationDays: 20 },

  { id: "seed_region_tigray_supply_01", userId: SUPPLIER, type: "available", title: "Mekelle Marble Stone Tiles", description: "Cut marble tiles for construction and decoration.", category: "other", quantity: "500 sqm", regionSlug: "tigray", citySlug: "mekelle", durationDays: 45, price: "900", currency: "ETB" },
  { id: "seed_region_tigray_supply_02", userId: SUPPLIER, type: "available", title: "Axum Honey — White Honey", description: "Premium white honey from Tigray highlands.", category: "food-beverage", quantity: "2 MT", regionSlug: "tigray", citySlug: "axum", durationDays: 35, price: "700", currency: "ETB" },
  { id: "seed_region_tigray_demand_01", userId: BUYER, type: "wanted", title: "Wanted: Irrigation Pumps", description: "Solar irrigation pumps for cooperative farms.", category: "machinery", quantity: "20 units", regionSlug: "tigray", citySlug: "mekelle", durationDays: 30 },

  { id: "seed_region_sidama_supply_01", userId: SUPPLIER, type: "available", title: "Hawassa Avocado — Hass Variety", description: "Fresh Hass avocados packed for local and export markets.", category: "agriculture", quantity: "12 MT", regionSlug: "sidama", citySlug: "hawassa", durationDays: 14, price: "85", currency: "ETB" },
  { id: "seed_region_sidama_demand_01", userId: BUYER, type: "wanted", title: "Wanted: Coffee Processing Bags", description: "Jute bags for coffee processing station.", category: "textiles", quantity: "10000 pcs", regionSlug: "sidama", citySlug: "hawassa", durationDays: 25 },

  { id: "seed_region_dire_supply_01", userId: SUPPLIER, type: "available", title: "Dire Dawa Dried Fruits Mix", description: "Dried mango and papaya mix, export packaging available.", category: "food-beverage", quantity: "3 MT", regionSlug: "dire-dawa", citySlug: "dire-dawa", durationDays: 30, price: "220", currency: "ETB" },
  { id: "seed_region_dire_demand_01", userId: BUYER, type: "wanted", title: "Wanted: PET Bottles for Juice Line", description: "Food-grade PET bottles, 500ml, with caps.", category: "chemicals", quantity: "100000 pcs", regionSlug: "dire-dawa", citySlug: "dire-dawa", durationDays: 15 },

  { id: "seed_region_harari_supply_01", userId: SUPPLIER, type: "available", title: "Harar Green Coffee — Longberry", description: "Harar longberry green coffee, sun-dried.", category: "food-beverage", quantity: "5 MT", regionSlug: "harari", citySlug: "harar", durationDays: 60, price: "520", currency: "ETB" },
  { id: "seed_region_harari_demand_01", userId: BUYER, type: "wanted", title: "Wanted: Spice Grinding Machine", description: "Small industrial spice grinder for local production.", category: "machinery", quantity: "2 units", regionSlug: "harari", citySlug: "harar", durationDays: 30 },

  { id: "seed_region_somali_supply_01", userId: SUPPLIER, type: "available", title: "Livestock Feed — Sesame Cake", description: "Sesame cake for cattle feed, bulk delivery.", category: "agriculture", quantity: "15 MT", regionSlug: "somali", citySlug: "jijiga", durationDays: 30, price: "1800", currency: "ETB" },
  { id: "seed_region_somali_demand_01", userId: BUYER, type: "wanted", title: "Wanted: Water Storage Tanks", description: "Plastic water tanks for community water points.", category: "other", quantity: "40 units", regionSlug: "somali", citySlug: "jijiga", durationDays: 20 },

  { id: "seed_region_south_supply_01", userId: SUPPLIER, type: "available", title: "Arba Minch Banana — Export Pack", description: "Fresh bananas, sorted and packed for transport.", category: "agriculture", quantity: "20 MT", regionSlug: "south-ethiopia", citySlug: "arba-minch", durationDays: 10, price: "45", currency: "ETB" },
  { id: "seed_region_south_demand_01", userId: BUYER, type: "wanted", title: "Wanted: Fruit Cold Chain Boxes", description: "Insulated boxes for banana transport.", category: "services", quantity: "500 units", regionSlug: "south-ethiopia", citySlug: "arba-minch", durationDays: 15 },

  { id: "seed_region_sw_supply_01", userId: SUPPLIER, type: "available", title: "Bonga Forest Honey", description: "Raw forest honey, filtered, food-grade containers.", category: "food-beverage", quantity: "1 MT", regionSlug: "south-west-ethiopia", citySlug: "bonga", durationDays: 40, price: "650", currency: "ETB" },
  { id: "seed_region_sw_demand_01", userId: BUYER, type: "wanted", title: "Wanted: Honey Jars & Labels", description: "Glass jars and printed labels for honey packaging.", category: "chemicals", quantity: "5000 pcs", regionSlug: "south-west-ethiopia", citySlug: "bonga", durationDays: 20 },

  { id: "seed_region_central_supply_01", userId: SUPPLIER, type: "available", title: "Hosaena Red Pepper — Berbere Grade", description: "Dried red pepper suitable for berbere production.", category: "agriculture", quantity: "4 MT", regionSlug: "central-ethiopia", citySlug: "hosanna", durationDays: 30, price: "300", currency: "ETB" },
  { id: "seed_region_central_demand_01", userId: BUYER, type: "wanted", title: "Wanted: Grain Milling Service", description: "Contract milling service for cereals.", category: "services", quantity: "10 MT/month", regionSlug: "central-ethiopia", citySlug: "butajira", durationDays: 30 },

  // Gambela: supplies only on purpose (Demands tab shows empty state)
  { id: "seed_region_gambela_supply_01", userId: SUPPLIER, type: "available", title: "Gambela Mango — Fresh Bulk", description: "Fresh mangoes harvested in Gambela, bulk lots.", category: "agriculture", quantity: "6 MT", regionSlug: "gambela", citySlug: "gambela", durationDays: 12, price: "60", currency: "ETB" },
  { id: "seed_region_gambela_supply_02", userId: SUPPLIER, type: "available", title: "Gambela Groundnut — Shelled", description: "Shelled groundnuts, cleaned and bagged.", category: "agriculture", quantity: "8 MT", regionSlug: "gambela", citySlug: "gambela", durationDays: 30, price: "140", currency: "ETB" },

  { id: "seed_region_benishangul_supply_01", userId: SUPPLIER, type: "available", title: "Assosa Sesame Oil — Cold Pressed", description: "Cold pressed sesame oil for food and cosmetic use.", category: "food-beverage", quantity: "5000 L", regionSlug: "benishangul-gumuz", citySlug: "assosa", durationDays: 30, price: "250", currency: "ETB" },
  { id: "seed_region_benishangul_demand_01", userId: BUYER, type: "wanted", title: "Wanted: Mining Safety Gear", description: "Helmets, boots, and safety vests for mining site.", category: "other", quantity: "200 sets", regionSlug: "benishangul-gumuz", citySlug: "assosa", durationDays: 25 },
];

function imageFor(category: string): string {
  const map: Record<string, string> = {
    "food-beverage": IMG.coffee,
    agriculture: IMG.grain,
    textiles: IMG.textile,
    machinery: IMG.machinery,
    chemicals: IMG.chemicals,
    electronics: IMG.electronics,
    services: IMG.produce,
    other: IMG.produce,
  };
  return map[category] ?? IMG.produce;
}

async function main() {
  const now = new Date();

  const users = [
    { id: SUPPLIER, name: "Seed Supplier", email: "seed.supplier@ethiotrade.local", role: "supplier", companyName: "Ethio Region Supplies", country: "ET", industry: "agriculture", companySize: "11-50" },
    { id: BUYER, name: "Seed Buyer", email: "seed.buyer@ethiotrade.local", role: "buyer", companyName: "Ethio Region Buyers", country: "ET", industry: "food-beverage", companySize: "11-50" },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, role: u.role, companyName: u.companyName, country: u.country, industry: u.industry, companySize: u.companySize, banned: false },
      create: { id: u.id, name: u.name, email: u.email, emailVerified: true, role: u.role, banned: false, companyName: u.companyName, country: u.country, industry: u.industry, companySize: u.companySize, createdAt: now, updatedAt: now },
    });
  }

  let upserted = 0;
  for (const l of listings) {
    const region = getEthiopiaRegion(l.regionSlug);
    const location = formatEthiopiaLocation(l.regionSlug, l.citySlug ?? null, "en") || l.regionSlug;
    const city = l.citySlug ? getEthiopiaCity(l.citySlug) : undefined;
    const expiresAt = new Date(now.getTime() + l.durationDays * 24 * 60 * 60 * 1000);
    const searchText = buildListingSearchText({
      title: l.title,
      description: l.description,
      category: l.category,
      categoryLabel: l.category,
      location,
      countryCode: "ET",
      countryName: "Ethiopia",
      quantity: l.quantity,
      originCountry: "Ethiopia",
      companyName: l.userId === SUPPLIER ? "Ethio Region Supplies" : "Ethio Region Buyers",
      tags: [region?.name ?? "", city?.name ?? "", l.regionSlug, l.citySlug ?? ""].filter(Boolean),
    });

    const data = {
      userId: l.userId,
      type: l.type,
      title: l.title,
      description: l.description,
      category: l.category,
      quantity: l.quantity,
      location,
      durationDays: l.durationDays,
      status: "active",
      expiresAt,
      price: l.price ?? null,
      currency: l.currency ?? null,
      countryCode: "ET",
      regionSlug: l.regionSlug,
      citySlug: l.citySlug ?? null,
      images: [imageFor(l.category)],
      searchText,
      updatedAt: now,
    };

    await prisma.listing.upsert({
      where: { id: l.id },
      update: data,
      create: { id: l.id, ...data, createdAt: new Date(now.getTime() - upserted * 60_000) },
    });
    upserted += 1;
  }

  console.log(`Seeded users=2 listings=${upserted}`);
  console.log(`Amhara available: ${amharaAvailable.length} (pagination: 3 pages at 12/page)`);
  console.log("Gambela: supplies only (Demands tab empty state). Afar: no seed rows (zero-count tile).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
