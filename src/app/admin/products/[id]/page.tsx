import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { CATEGORIES, STYLES, type CategoryId } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { csv } from "@/lib/format";
import { SEASONS, SEASON_ORDER } from "@/lib/seasons";
import { ProductForm } from "../../_components/ProductForm";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin(`/admin/products/${id}`);
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) notFound();
  const orders = await prisma.orderItem.count({ where: { productId: product.id } });

  return (
    <div>
      <Link href="/admin/products" className="text-sm font-semibold text-leaf underline underline-offset-2">All products</Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[1.9rem]">{product.name}</h2>
          <p className="mt-1 text-sm text-muted">
            {CATEGORIES[product.category as CategoryId]?.single ?? product.category} · {STYLES[product.style] ?? product.style} · {csv(product.flowers).join(", ") || "no flowers listed"} · ordered {orders} time{orders === 1 ? "" : "s"}
          </p>
        </div>
        {product.active && (
          <Link href={`/shop/${product.slug}`} className="btn btn-ghost min-h-10 py-2 text-sm" target="_blank">
            View in the shop
          </Link>
        )}
      </div>
      <div className="mt-6">
        <ProductForm
          product={{
            id: product.id,
            slug: product.slug,
            name: product.name,
            art: product.art,
            price: product.price,
            shortDescription: product.shortDescription,
            description: product.description,
            image: product.image,
            active: product.active,
            bestseller: product.bestseller,
            seasons: csv(product.seasons),
          }}
          seasons={SEASON_ORDER.map((s) => ({ id: s, name: SEASONS[s].name, months: SEASONS[s].months }))}
        />
      </div>
    </div>
  );
}
