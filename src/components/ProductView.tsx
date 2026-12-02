// The product page's layout, shared by the shop and its static preview.
// Each supplies its own buying area: a form in the shop, a notice in the preview.
import Link from "next/link";
import { CATEGORIES, COLOURS, STYLES, type CategoryId } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { csv, rand } from "@/lib/format";
import { PRODUCT_PHOTO_SIZES } from "@/lib/images";
import { SEASONS, currentSeason, isInSeason, type SeasonId } from "@/lib/seasons";
import { Icon } from "./Icon";
import { MorphingArt, ProductGrid } from "./ProductCard";


export async function loadProduct(slug: string) {
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product || !product.active) return null;

  const isExtra = product.category === "extra";
  const flowers = csv(product.flowers);
  const [extras, related, occasions] = await Promise.all([
    isExtra ? [] : prisma.product.findMany({ where: { category: "extra", active: true, slug: { not: "handwritten-card" } }, orderBy: { sortOrder: "asc" } }),
    prisma.product.findMany({
      where: {
        active: true,
        slug: { not: product.slug },
        OR: isExtra ? [{ category: "extra" }] : [{ category: product.category }, ...flowers.map((f) => ({ flowers: { contains: f } }))],
      },
      orderBy: [{ bestseller: "desc" }, { sortOrder: "asc" }],
      take: 4,
    }),
    prisma.occasion.findMany({
      where: { OR: [{ suggested: { contains: product.slug } }, { packages: { some: { items: { some: { productId: product.id } } } } }] },
      orderBy: { sortOrder: "asc" },
      take: 8,
    }),
  ]);
  return { product, isExtra, flowers, extras, related, occasions };
}

export type ProductData = NonNullable<Awaited<ReturnType<typeof loadProduct>>>;

export function ProductView({
  data,
  buy,
  delivery,
  choose,
}: {
  data: ProductData;
  /** The buying area under the description. */
  buy: React.ReactNode;
  /** One sentence on when it can arrive. */
  delivery: string;
  /** The "let them choose" suggestion, if this product can be sent that way. */
  choose?: { href: string; text: string };
}) {
  const { product, isExtra, flowers, related, occasions } = data;
  const season = currentSeason();
  const inSeason = isInSeason(product.seasons, season.id);
  const seasons = csv(product.seasons) as SeasonId[];
  const colours = csv(product.colours);
  const category = CATEGORIES[product.category as CategoryId]?.label ?? "Shop";
  const label = inSeason ? "In season now" : product.bestseller ? "Bestseller" : null;

  return (
    <div className="container-page pt-4 sm:pt-8">
      <Link
        href={`/shop?category=${product.category}`}
        transitionTypes={["zoom-out"]}
        className="press -ml-1 inline-flex h-9 items-center gap-0.5 rounded-full pr-2 text-[0.9375rem] text-protea"
      >
        <Icon name="chevronLeft" className="size-5" strokeWidth={2} />
        {category}
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-20 lg:self-start">
          <MorphingArt product={product} eager sizes={PRODUCT_PHOTO_SIZES} className="aspect-square rounded-[1.75rem] sm:rounded-[2.25rem]" />
        </div>

        <div className="lg:pt-4">
          {label && <p className="text-[0.9375rem] font-medium text-protea">{label}</p>}
          <h1 className="mt-1 text-[2.5rem] sm:text-[3.25rem]">{product.name}</h1>
          <p className="mt-3 text-[1.3125rem] tracking-[-0.02em] text-ink-soft">{rand(product.price)}</p>
          <p className="mt-6 max-w-[34rem] text-[1.0625rem] leading-relaxed text-ink-soft">{product.description}</p>

          {buy}

          {choose && !isExtra && (
            <Link href={choose.href} transitionTypes={["push"]} className="press gift-tag mt-6 flex items-center gap-3.5 p-4">
              <Icon name="link" className="size-5 shrink-0 text-protea" />
              <span className="text-[0.9375rem] leading-snug">
                <span className="font-semibold">Not sure this is the one?</span> {choose.text}
              </span>
            </Link>
          )}

          <dl className="surface rows mt-10 px-5">
            <Fact icon="truck" term="Delivery">
              {delivery}{" "}
              <Link href="/delivery" transitionTypes={["push"]} className="link">All options</Link>
            </Fact>
            {!isExtra && (
              <Fact icon="leaf" term="Season">
                {seasons.length ? `At its best in ${seasons.map((s) => SEASONS[s].name.toLowerCase()).join(" and ")}.` : "Available all year."}{" "}
                {seasons.length > 0 && !inSeason && "We'll use the closest seasonal match until then."}
              </Fact>
            )}
            {!isExtra && (
              <Fact icon="flower" term="What's in it">
                <span className="capitalize">{flowers.join(", ")}</span>, in a {(STYLES[product.style] ?? product.style).toLowerCase()} style.
              </Fact>
            )}
            {!isExtra && colours.length > 0 && (
              <div className="flex gap-3.5 py-4">
                <span className="mt-1 flex w-6 shrink-0 justify-center -space-x-1.5">
                  {colours.map((c) => (
                    <span key={c} className="size-4 rounded-full ring-2 ring-white" style={{ background: COLOURS[c] ?? "#ccc" }} />
                  ))}
                </span>
                <div>
                  <dt className="font-medium">Colours</dt>
                  <dd className="text-[0.9375rem] capitalize text-muted">{colours.join(", ")}</dd>
                </div>
              </div>
            )}
          </dl>

          {occasions.length > 0 && (
            <div className="mt-10">
              <h2 className="text-[1.3125rem] tracking-[-0.022em]">Often sent for</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {occasions.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/occasions/${o.slug}`} transitionTypes={["push"]} className="chip">{o.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24 sm:mt-32">
          <h2 className="mb-8 text-[1.875rem] sm:text-[2.5rem]">You might also like</h2>
          <ProductGrid products={related} columns="wide" />
        </section>
      )}
    </div>
  );
}

function Fact({ icon, term, children }: { icon: "truck" | "leaf" | "flower"; term: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3.5 py-4">
      <Icon name={icon} className="mt-0.5 size-6 shrink-0 text-protea" />
      <div>
        <dt className="font-medium">{term}</dt>
        <dd className="text-[0.9375rem] leading-relaxed text-muted">{children}</dd>
      </div>
    </div>
  );
}
