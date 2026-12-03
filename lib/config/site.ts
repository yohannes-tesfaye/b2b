/**
 * Shared site metadata used by the header, footer, about and contact pages.
 * Update contact details here once; every surface reads from this object.
 */
export const SITE = {
  name: "Ethio Trade",
  legalName: "Ethio Trade Trading PLC",
  tagline: "Import · Export",
  description:
    "B2B marketplace connecting Ethiopian manufacturers, raw-material suppliers and buyers with verified wholesale partners at home and abroad.",
  phone: "+251 901 964 187",
  phoneHref: "tel:+251901964187",
  email: "support@ethiotrade.com",
  emailHref: "mailto:support@ethiotrade.com",
  address: {
    street: "Bole Road, Getu Commercial Center, 6th floor",
    city: "Addis Ababa",
    country: "Ethiopia",
    postalCode: "1000",
  },
  hours: "Mon–Fri, 8:30–17:30 (EAT)",
  foundedYear: 2024,
  socials: {
    linkedin: "https://www.linkedin.com/company/ethio-trade",
    x: "https://x.com/ethiotrade",
    telegram: "https://t.me/ethiotrade",
  },
} as const;

/** Office address on one line, used in footers and legal blocks. */
export const SITE_ADDRESS_LINE = `${SITE.address.street}, ${SITE.address.city}, ${SITE.address.country}`;
