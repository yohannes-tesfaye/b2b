// BROWSE-BY-CATEGORY — TEMPORARILY PARKED
//
// The taxonomy page is hidden from the header, footer and contact page for
// now. Old links and bookmarks land on the product search instead of a 404.
// To bring it back: restore the previous implementation from git history
// (`git log -- "app/[locale]/(main)/(user-facing)/categories/page.tsx"`) and
// re-add `nav.categories` in `lib/config/navigation.ts` plus the footer link in
// `lib/config/footer.ts`.
import { permanentRedirect } from "next/navigation";

export default async function CategoriesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  permanentRedirect(`/${locale}/products`);
}
