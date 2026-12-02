import Link from "next/link";
import { artTint, parseArt } from "@/lib/art";
import { rand } from "@/lib/format";
import { currentSeason, isInSeason } from "@/lib/seasons";
import { FlowerArt } from "./FlowerArt";

export type CardProduct = {
  slug: string;
  name: string;
  shortDescription: string;
  price: number;
  art: string;
  seasons: string;
  bestseller: boolean;
  image?: string | null;
};

export function ProductArt({ product, className = "" }: { product: Pick<CardProduct, "slug" | "art" | "name" | "image">; className?: string }) {
  const recipe = parseArt(product.art);
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: artTint(recipe) }}>
      {product.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={product.image} alt={product.name} className="size-full object-cover" />
      ) : (
        <FlowerArt art={recipe} seed={product.slug} className="size-full p-[6%]" title={product.name} />
      )}
    </div>
  );
}

export function ProductCard({ product, reason, priority }: { product: CardProduct; reason?: string; priority?: boolean }) {
  const season = currentSeason().id;
  const inSeason = isInSeason(product.seasons, season);
  return (
    <Link href={`/shop/${product.slug}`} className="group flex flex-col" prefetch={priority ? true : undefined}>
      <div className="relative">
        <ProductArt product={product} className="aspect-square rounded-[var(--radius-card)] transition-transform duration-300 group-hover:scale-[1.015]" />
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {inSeason && <span className="rounded-full bg-pollen px-2.5 py-1 text-[0.72rem] font-bold text-ink">In season</span>}
          {product.bestseller && <span className="rounded-full bg-white/90 px-2.5 py-1 text-[0.72rem] font-bold text-ink">Bestseller</span>}
        </div>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <h3 className="font-sans text-[0.98rem] font-semibold leading-snug group-hover:underline group-hover:underline-offset-2">{product.name}</h3>
        <p className="shrink-0 font-semibold">{rand(product.price)}</p>
      </div>
      {reason ? (
        <p className="mt-1 text-sm font-medium text-protea">{reason}</p>
      ) : (
        <p className="mt-1 line-clamp-2 text-sm text-muted">{product.shortDescription}</p>
      )}
    </Link>
  );
}

export function ProductGrid({ products, columns = "default" }: { products: CardProduct[]; columns?: "default" | "wide" }) {
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 ${columns === "wide" ? "lg:grid-cols-4" : "md:grid-cols-3 lg:grid-cols-4"}`}>
      {products.map((p, i) => (
        <ProductCard key={p.slug} product={p} priority={i < 4} />
      ))}
    </div>
  );
}

export function SectionHeader({ title, intro, action }: { title: string; intro?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="max-w-2xl">
        <h2 className="text-[1.75rem] sm:text-[2.1rem]">{title}</h2>
        {intro && <p className="mt-2 text-muted">{intro}</p>}
      </div>
      {action}
    </div>
  );
}
