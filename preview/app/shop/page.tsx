import type { Metadata } from "next";
import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { currentSeason } from "@/lib/seasons";
import { PreviewShop, ShopView, type ShopProduct } from "../../components/PreviewShop";

export const metadata: Metadata = { title: "Shop flowers, plants and gifts" };

export default async function PreviewShopPage() {
  const season = currentSeason();
  const rows = await prisma.product.findMany({ where: { active: true }, orderBy: [{ bestseller: "desc" }, { sortOrder: "asc" }] });
  const products: ShopProduct[] = rows.map((p) => ({
    slug: p.slug,
    name: p.name,
    shortDescription: p.shortDescription,
    price: p.price,
    art: p.art,
    seasons: p.seasons,
    bestseller: p.bestseller,
    image: p.image,
    category: p.category,
    colours: p.colours,
    flowers: p.flowers,
    sortOrder: p.sortOrder,
  }));

  // useSearchParams needs a Suspense boundary in a static export; the fallback is the unfiltered shop.
  const props = { products, seasonId: season.id, seasonName: season.name };
  return (
    <Suspense fallback={<ShopView {...props} />}>
      <PreviewShop {...props} />
    </Suspense>
  );
}
