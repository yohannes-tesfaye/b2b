export type EthiopiaCity = {
  slug: string;
  name: string;
  nameAm: string;
};

export type EthiopiaRegion = {
  slug: string;
  name: string;
  nameAm: string;
  cities: EthiopiaCity[];
};

export const ETHIOPIA_REGIONS: EthiopiaRegion[] = [
  {
    slug: "addis-ababa",
    name: "Addis Ababa",
    nameAm: "አዲስ አበባ",
    cities: [{ slug: "addis-ababa", name: "Addis Ababa", nameAm: "አዲስ አበባ" }],
  },
  {
    slug: "afar",
    name: "Afar",
    nameAm: "አፋር",
    cities: [
      { slug: "semera", name: "Semera", nameAm: "ሰመራ" },
      { slug: "asaita", name: "Asaita", nameAm: "አሳይታ" },
    ],
  },
  {
    slug: "amhara",
    name: "Amhara",
    nameAm: "አማራ",
    cities: [
      { slug: "bahir-dar", name: "Bahir Dar", nameAm: "ባሕር ዳር" },
      { slug: "gondar", name: "Gondar", nameAm: "ጎንደር" },
      { slug: "dessie", name: "Dessie", nameAm: "ደሴ" },
      { slug: "debre-markos", name: "Debre Markos", nameAm: "ደብረ ማርቆስ" },
      { slug: "debre-birhan", name: "Debre Birhan", nameAm: "ደብረ ብርሃን" },
      { slug: "kombolcha", name: "Kombolcha", nameAm: "ኮምቦልቻ" },
    ],
  },
  {
    slug: "benishangul-gumuz",
    name: "Benishangul-Gumuz",
    nameAm: "ቤንሻንጉል ጉሙዝ",
    cities: [{ slug: "assosa", name: "Assosa", nameAm: "አሶሳ" }],
  },
  {
    slug: "dire-dawa",
    name: "Dire Dawa",
    nameAm: "ድሬዳዋ",
    cities: [{ slug: "dire-dawa", name: "Dire Dawa", nameAm: "ድሬዳዋ" }],
  },
  {
    slug: "gambela",
    name: "Gambela",
    nameAm: "ጋምቤላ",
    cities: [{ slug: "gambela", name: "Gambela", nameAm: "ጋምቤላ" }],
  },
  {
    slug: "harari",
    name: "Harari",
    nameAm: "ሐረሪ",
    cities: [{ slug: "harar", name: "Harar", nameAm: "ሐረር" }],
  },
  {
    slug: "oromia",
    name: "Oromia",
    nameAm: "ኦሮሚያ",
    cities: [
      { slug: "adama", name: "Adama", nameAm: "አዳማ" },
      { slug: "jimma", name: "Jimma", nameAm: "ጅማ" },
      { slug: "bishoftu", name: "Bishoftu", nameAm: "ቢሾፍቱ" },
      { slug: "nekemte", name: "Nekemte", nameAm: "ነቀምቴ" },
      { slug: "shashemene", name: "Shashemene", nameAm: "ሻሸመኔ" },
      { slug: "ambo", name: "Ambo", nameAm: "አምቦ" },
    ],
  },
  {
    slug: "sidama",
    name: "Sidama",
    nameAm: "ሲዳማ",
    cities: [{ slug: "hawassa", name: "Hawassa", nameAm: "ሐዋሳ" }],
  },
  {
    slug: "somali",
    name: "Somali",
    nameAm: "ሶማሌ",
    cities: [
      { slug: "jijiga", name: "Jijiga", nameAm: "ጅጅጋ" },
      { slug: "gode", name: "Gode", nameAm: "ጎዴ" },
    ],
  },
  {
    slug: "south-ethiopia",
    name: "Southern Ethiopia",
    nameAm: "ደቡብ ኢትዮጵያ",
    cities: [
      { slug: "wolaita-sodo", name: "Wolaita Sodo", nameAm: "ወላይታ ሶዶ" },
      { slug: "arba-minch", name: "Arba Minch", nameAm: "አርባ ምንጭ" },
      { slug: "dilla", name: "Dilla", nameAm: "ዲላ" },
    ],
  },
  {
    slug: "south-west-ethiopia",
    name: "South West Ethiopia",
    nameAm: "ደቡብ ምዕራብ ኢትዮጵያ",
    cities: [{ slug: "bonga", name: "Bonga", nameAm: "ቦንጋ" }],
  },
  {
    slug: "tigray",
    name: "Tigray",
    nameAm: "ትግራይ",
    cities: [
      { slug: "mekelle", name: "Mekelle", nameAm: "መቀሌ" },
      { slug: "adigrat", name: "Adigrat", nameAm: "አዲግራት" },
      { slug: "axum", name: "Axum", nameAm: "አክሱም" },
      { slug: "shire", name: "Shire", nameAm: "ሽሬ" },
    ],
  },
  {
    slug: "central-ethiopia",
    name: "Central Ethiopia",
    nameAm: "ማእከላዊ ኢትዮጵያ",
    cities: [
      { slug: "hosanna", name: "Hosaena", nameAm: "ሆሣዕና" },
      { slug: "butajira", name: "Butajira", nameAm: "ቡታጅራ" },
    ],
  },
];

export const ETHIOPIA_REGION_BY_SLUG = new Map(
  ETHIOPIA_REGIONS.map((region) => [region.slug, region])
);

export const ETHIOPIA_CITY_BY_SLUG = new Map(
  ETHIOPIA_REGIONS.flatMap((region) =>
    region.cities.map((city) => [city.slug, { ...city, regionSlug: region.slug }] as const)
  )
);

export function getEthiopiaRegion(slug: string | null | undefined) {
  if (!slug) return undefined;
  return ETHIOPIA_REGION_BY_SLUG.get(slug);
}

export function getEthiopiaCity(slug: string | null | undefined) {
  if (!slug) return undefined;
  return ETHIOPIA_CITY_BY_SLUG.get(slug);
}

export function getEthiopiaRegionLabel(
  slug: string | null | undefined,
  locale: "en" | "am" = "en"
) {
  const region = getEthiopiaRegion(slug);
  if (!region) return slug ?? "";
  return locale === "am" ? region.nameAm : region.name;
}

export function getEthiopiaCityLabel(
  slug: string | null | undefined,
  locale: "en" | "am" = "en"
) {
  const city = getEthiopiaCity(slug);
  if (!city) return slug ?? "";
  return locale === "am" ? city.nameAm : city.name;
}

export function formatEthiopiaLocation(
  regionSlug: string | null | undefined,
  citySlug: string | null | undefined,
  locale: "en" | "am" = "en"
) {
  const region = getEthiopiaRegion(regionSlug);
  const city = getEthiopiaCity(citySlug);
  if (!region && !city) return "";
  if (city && region) {
    const cityLabel = locale === "am" ? city.nameAm : city.name;
    const regionLabel = locale === "am" ? region.nameAm : region.name;
    return city.slug === region.slug ? regionLabel : `${cityLabel}, ${regionLabel}`;
  }
  if (region) return locale === "am" ? region.nameAm : region.name;
  return locale === "am" ? (city?.nameAm ?? "") : (city?.name ?? "");
}

const LOCATION_ALIASES: Record<string, { regionSlug: string; citySlug?: string }> = {
  "addis ababa": { regionSlug: "addis-ababa", citySlug: "addis-ababa" },
  "addis abeba": { regionSlug: "addis-ababa", citySlug: "addis-ababa" },
  adama: { regionSlug: "oromia", citySlug: "adama" },
  nazret: { regionSlug: "oromia", citySlug: "adama" },
  nazareth: { regionSlug: "oromia", citySlug: "adama" },
  hawassa: { regionSlug: "sidama", citySlug: "hawassa" },
  awassa: { regionSlug: "sidama", citySlug: "hawassa" },
  "bahir dar": { regionSlug: "amhara", citySlug: "bahir-dar" },
  bahirdar: { regionSlug: "amhara", citySlug: "bahir-dar" },
  gondar: { regionSlug: "amhara", citySlug: "gondar" },
  gonder: { regionSlug: "amhara", citySlug: "gondar" },
  mekelle: { regionSlug: "tigray", citySlug: "mekelle" },
  mekele: { regionSlug: "tigray", citySlug: "mekelle" },
  "dire dawa": { regionSlug: "dire-dawa", citySlug: "dire-dawa" },
  diredawa: { regionSlug: "dire-dawa", citySlug: "dire-dawa" },
  harar: { regionSlug: "harari", citySlug: "harar" },
  harer: { regionSlug: "harari", citySlug: "harar" },
  jimma: { regionSlug: "oromia", citySlug: "jimma" },
  jima: { regionSlug: "oromia", citySlug: "jimma" },
  dessie: { regionSlug: "amhara", citySlug: "dessie" },
  desse: { regionSlug: "amhara", citySlug: "dessie" },
  "debre markos": { regionSlug: "amhara", citySlug: "debre-markos" },
  debremarkos: { regionSlug: "amhara", citySlug: "debre-markos" },
  "debre birhan": { regionSlug: "amhara", citySlug: "debre-birhan" },
  kombolcha: { regionSlug: "amhara", citySlug: "kombolcha" },
  jijiga: { regionSlug: "somali", citySlug: "jijiga" },
  semera: { regionSlug: "afar", citySlug: "semera" },
  assosa: { regionSlug: "benishangul-gumuz", citySlug: "assosa" },
  gambela: { regionSlug: "gambela", citySlug: "gambela" },
  "arba minch": { regionSlug: "south-ethiopia", citySlug: "arba-minch" },
  "wolaita sodo": { regionSlug: "south-ethiopia", citySlug: "wolaita-sodo" },
  sodo: { regionSlug: "south-ethiopia", citySlug: "wolaita-sodo" },
  dilla: { regionSlug: "south-ethiopia", citySlug: "dilla" },
  shashemene: { regionSlug: "oromia", citySlug: "shashemene" },
  nekemte: { regionSlug: "oromia", citySlug: "nekemte" },
  bishoftu: { regionSlug: "oromia", citySlug: "bishoftu" },
  "debre zeit": { regionSlug: "oromia", citySlug: "bishoftu" },
  ambo: { regionSlug: "oromia", citySlug: "ambo" },
  adigrat: { regionSlug: "tigray", citySlug: "adigrat" },
  axum: { regionSlug: "tigray", citySlug: "axum" },
  aksum: { regionSlug: "tigray", citySlug: "axum" },
  shire: { regionSlug: "tigray", citySlug: "shire" },
  hosaena: { regionSlug: "central-ethiopia", citySlug: "hosanna" },
  hosanna: { regionSlug: "central-ethiopia", citySlug: "hosanna" },
  butajira: { regionSlug: "central-ethiopia", citySlug: "butajira" },
  bonga: { regionSlug: "south-west-ethiopia", citySlug: "bonga" },
  humera: { regionSlug: "tigray" },
};

const REGION_ALIASES: Record<string, string> = {
  "addis ababa": "addis-ababa",
  afar: "afar",
  amhara: "amhara",
  "benishangul gumuz": "benishangul-gumuz",
  "benishangul-gumuz": "benishangul-gumuz",
  "dire dawa": "dire-dawa",
  gambela: "gambela",
  harari: "harari",
  harar: "harari",
  oromia: "oromia",
  sidama: "sidama",
  somali: "somali",
  "south ethiopia": "south-ethiopia",
  "southern ethiopia": "south-ethiopia",
  snnpr: "south-ethiopia",
  "south west ethiopia": "south-west-ethiopia",
  "southwest ethiopia": "south-west-ethiopia",
  tigray: "tigray",
  "central ethiopia": "central-ethiopia",
};

function normalizeKey(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchEthiopiaLocation(location: string | null | undefined) {
  const raw = (location ?? "").trim();
  if (!raw) return null;
  const normalized = normalizeKey(raw);
  if (!normalized) return null;

  const parts = normalized
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  const hasEthiopia = parts.includes("ethiopia") || normalized.includes("ethiopia");

  for (const part of parts) {
    const city = LOCATION_ALIASES[part];
    if (city) return { ...city, matched: "city" as const };
  }

  for (const [alias, match] of Object.entries(LOCATION_ALIASES)) {
    if (normalized === alias || normalized.startsWith(`${alias} `) || normalized.includes(` ${alias} `)) {
      return { ...match, matched: "city" as const };
    }
  }

  for (const part of parts) {
    const regionSlug = REGION_ALIASES[part];
    if (regionSlug) return { regionSlug, matched: "region" as const };
  }

  if (hasEthiopia) {
    for (const [alias, regionSlug] of Object.entries(REGION_ALIASES)) {
      if (normalized.includes(alias)) return { regionSlug, matched: "region" as const };
    }
  }

  return null;
}

export function isEthiopiaLocation(location: string | null | undefined) {
  const raw = (location ?? "").trim();
  if (!raw) return false;
  const normalized = normalizeKey(raw);
  if (normalized.includes("ethiopia")) return true;
  return matchEthiopiaLocation(raw) !== null;
}
