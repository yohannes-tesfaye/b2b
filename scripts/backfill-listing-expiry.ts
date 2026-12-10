import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { DEFAULT_LISTING_RENEWAL_DAYS } from "../lib/config/listing-lifecycle";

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

async function main() {
  const days = DEFAULT_LISTING_RENEWAL_DAYS;
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  // Only active listings with no expiry. Never touches other statuses.
  const result = await prisma.listing.updateMany({
    where: { status: "active", expiresAt: null },
    data: { expiresAt },
  });

  console.log(`Backfilled expiry for ${result.count} active listing(s) (+${days} days).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
