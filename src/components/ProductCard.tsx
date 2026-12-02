import Link from "next/link";
import { ViewTransition } from "react";
import { artTint, parseArt } from "@/lib/art";
import { rand } from "@/lib/format";
import { photoSrcSet } from "@/lib/images";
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

/** The view-transition name that ties a product's photo on a card to the same photo on its page. */
export const photoName = (slug: string) => `photo-${slug}`;

export function ProductArt({
  product,
  className = "",
  eager,
  sizes = "(min-width: 1024px) 18rem, 50vw",
}: {
  product: Pick<CardProduct, "slug" | "art" | "name" | "image">;
  className?: string;
  eager?: boolean;
  /** How wide the photo is shown, so the browser can pick the right file. */
  sizes?: string;
}) {
  const recipe = parseArt(product.art);
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: artTint(recipe) }}>
      {product.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.image}
          srcSet={photoSrcSet(product.image)}
          sizes={sizes}
          alt={product.name}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="size-full object-cover"
        />
      ) : (
        <FlowerArt art={recipe} seed={product.slug} className="size-full p-[6%]" title={product.name} />
      )}
    </div>
  );
}

/**
 * The product's photo, named so it flies between the card and the product page.
 * A name may appear only once per page, so pass `morph={false}` for repeats.
 */
export function MorphingArt({ morph = true, ...props }: React.ComponentProps<typeof ProductArt> & { morph?: boolean }) {
  if (!morph) return <ProductArt {...props} />;
  return (
    <ViewTransition name={photoName(props.product.slug)} share="morph" default="none">
      <ProductArt {...props} />
    </ViewTransition>
  );
}

export function ProductCard({ product, reason, priority, morph = true }: { product: CardProduct; reason?: string; priority?: boolean; morph?: boolean }) {
  const inSeason = isInSeason(product.seasons, currentSeason().id);
  const label = inSeason ? "In season" : product.bestseller ? "Bestseller" : null;
  return (
    <Link
      href={`/shop/${product.slug}`}
      transitionTypes={["zoom"]}
      data-photo={product.image ?? undefined}
      className="press group flex flex-col"
      prefetch={priority ? true : undefined}
    >
      <div className="overflow-hidden rounded-[var(--radius-card)]">
        <MorphingArt
          product={product}
          morph={morph}
          eager={priority}
          className="aspect-square rounded-[var(--radius-card)] transition-transform duration-700 ease-[var(--ease-ios)] group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-3.5 px-0.5">
        {label && <p className="text-[0.75rem] font-medium text-protea">{label}</p>}
        <h3 className="font-sans text-[1.0625rem] font-semibold leading-snug tracking-[-0.02em]">{product.name}</h3>
        <p className="mt-0.5 text-[0.9375rem] text-ink-soft">{rand(product.price)}</p>
        {reason && <p className="mt-1 text-[0.8125rem] text-muted">{reason}</p>}
      </div>
    </Link>
  );
}

export function ProductGrid({ products, columns = "default", noMorph = [] }: { products: CardProduct[]; columns?: "default" | "wide"; noMorph?: string[] }) {
  return (
    <div className={`grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 ${columns === "wide" ? "lg:grid-cols-4" : "md:grid-cols-3 lg:grid-cols-4"}`}>
      {products.map((p, i) => (
        <ProductCard key={p.slug} product={p} priority={i < 4} morph={!noMorph.includes(p.slug)} />
      ))}
    </div>
  );
}

export function SectionHeader({ title, intro, action }: { title: string; intro?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-2xl">
        <h2 className="text-[1.875rem] sm:text-[2.5rem]">{title}</h2>
        {intro && <p className="mt-2.5 text-[1.0625rem] leading-relaxed text-muted">{intro}</p>}
      </div>
      {action}
    </div>
  );
}
