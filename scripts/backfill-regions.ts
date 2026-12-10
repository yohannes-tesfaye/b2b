import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { matchEthiopiaLocation, isEthiopiaLocation } from "../lib/config/ethiopia-locations";

function resolveSchema() {
  try {
    return new URL(process.env.DATABASE_URL || "").searchParams.get("schema") || "public";
  } catch {
    return "public";
  }
}

const adapter = new PrismaPg(process.env.DATABASE_URL || "", { schema: resolveSchema() });
const prisma = new PrismaClient({ adapter });

async function main() {
  const listings = await prisma.listing.findMany({
    where: { regionSlug: null },
    select: { id: true, location: true, countryCode: true },
  });

  let matched = 0;
  let skipped = 0;

  for (const listing of listings) {
    const isEthiopian =
      listing.countryCode?.toUpperCase() === "ET" || isEthiopiaLocation(listing.location);
    if (!isEthiopian) {
      skipped += 1;
      continue;
    }

    const match = matchEthiopiaLocation(listing.location);
    if (!match) {
      skipped += 1;
      continue;
    }

    await prisma.listing.update({
      where: { id: listing.id },
      data: {
        regionSlug: match.regionSlug,
        citySlug: "citySlug" in match ? (match.citySlug ?? null) : null,
      },
    });
    matched += 1;
  }

  console.log(`Backfill complete. matched=${matched} skipped=${skipped} scanned=${listings.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
