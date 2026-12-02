import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addToCart } from "@/app/actions/cart";
import { FlowerArt } from "@/components/FlowerArt";
import { Icon } from "@/components/Icon";
import { ProductArt, ProductGrid } from "@/components/ProductCard";
import { CATEGORIES, COLOURS, STYLES, type CategoryId } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { SAME_DAY_CUTOFF_HOUR, saNow } from "@/lib/delivery";
import { csv, rand } from "@/lib/format";
import { SEASONS, currentSeason, isInSeason, type SeasonId } from "@/lib/seasons";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = await prisma.product.findUnique({ where: { slug }, select: { name: true, shortDescription: true } });
  return p ? { title: p.name, description: p.shortDescription } : {};
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product || !product.active) notFound();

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

  const season = currentSeason();
  const inSeason = isInSeason(product.seasons, season.id);
  const seasons = csv(product.seasons) as SeasonId[];
  const now = saNow();
  const sameDayOpen = now.weekday !== 0 && now.hour < SAME_DAY_CUTOFF_HOUR && product.sameDay;

  return (
    <div className="container-page pt-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap gap-1.5">
          <li><Link href="/shop" className="hover:text-ink">Shop</Link> /</li>
          <li><Link href={`/shop?category=${product.category}`} className="hover:text-ink">{CATEGORIES[product.category as CategoryId]?.label}</Link> /</li>
          <li aria-current="page" className="text-ink">{product.name}</li>
        </ol>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <ProductArt product={product} className="aspect-square rounded-[1.75rem]" />
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            {inSeason && <span className="rounded-full bg-pollen px-3 py-1 text-xs font-bold">In season now</span>}
            {product.bestseller && <span className="rounded-full bg-sage px-3 py-1 text-xs font-bold">Bestseller</span>}
          </div>
          <h1 className="mt-3 text-[2.3rem] sm:text-[2.9rem]">{product.name}</h1>
          <p className="mt-2 text-2xl font-semibold">{rand(product.price)}</p>
          <p className="mt-4 max-w-prose text-[1.05rem] leading-relaxed text-ink/85">{product.description}</p>

          <form action={addToCart} className="mt-8 space-y-6">
            <input type="hidden" name="kind" value="product" />
            <input type="hidden" name="slug" value={product.slug} />

            {extras.length > 0 && (
              <fieldset>
                <legend className="font-semibold">Add a little extra</legend>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {extras.map((e) => (
                    <label key={e.slug} className="group relative flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-white p-2 has-[:checked]:border-ink has-[:checked]:ring-2 has-[:checked]:ring-ink">
                      <input type="checkbox" name="extras" value={e.slug} className="peer sr-only" />
                      <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-mist">
                        <FlowerArt art={e.art} seed={e.slug} image={e.image} className="size-full p-0.5" />
                      </span>
                      <span className="min-w-0 text-sm leading-tight">
                        <span className="block truncate font-medium">{e.name}</span>
                        <span className="text-muted">+{rand(e.price)}</span>
                      </span>
                      <Icon name="check" className="absolute right-2 top-2 hidden size-4 text-protea peer-checked:block" strokeWidth={3} />
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label htmlFor="qty" className="label">Quantity</label>
                <select id="qty" name="qty" defaultValue="1" className="field w-24">
                  {Array.from({ length: 10 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{i + 1}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary min-w-48 flex-1 sm:flex-none">
                <Icon name="bag" className="size-5" />
                Add to cart
              </button>
            </div>
            <p className="text-sm text-muted">Every order includes a free printed message card. You&rsquo;ll write it at checkout.</p>
          </form>

          {!isExtra && (
            <Link href={`/let-them-choose?suggest=${product.slug}`} className="mt-6 flex items-center gap-3 rounded-2xl gift-tag p-4">
              <Icon name="link" className="size-5 shrink-0 text-protea" />
              <span className="text-sm">
                <span className="font-semibold">Not sure this is the one?</span> Send a link and let them choose from bouquets like this, without seeing prices.
              </span>
            </Link>
          )}

          <dl className="mt-8 grid gap-x-6 gap-y-5 border-t border-line pt-6 sm:grid-cols-2">
            <div className="flex gap-3">
              <Icon name="truck" className="mt-0.5 size-5 shrink-0 text-protea" />
              <div>
                <dt className="font-semibold">Delivery</dt>
                <dd className="text-sm text-muted">
                  {sameDayOpen ? "Order by 2pm for same-day delivery in our metro areas." : "Next-day delivery in our metro areas, or choose a date."}{" "}
                  <Link href="/delivery" className="underline underline-offset-2">All options</Link>
                </dd>
              </div>
            </div>
            {!isExtra && (
              <div className="flex gap-3">
                <Icon name="leaf" className="mt-0.5 size-5 shrink-0 text-protea" />
                <div>
                  <dt className="font-semibold">Season</dt>
                  <dd className="text-sm text-muted">
                    {seasons.length ? `At its best in ${seasons.map((s) => SEASONS[s].name.toLowerCase()).join(" and ")}.` : "Available all year."}{" "}
                    {seasons.length > 0 && !inSeason && "We'll use the closest seasonal match until then."}
                  </dd>
                </div>
              </div>
            )}
            {!isExtra && (
              <div className="flex gap-3">
                <Icon name="flower" className="mt-0.5 size-5 shrink-0 text-protea" />
                <div>
                  <dt className="font-semibold">What&rsquo;s in it</dt>
                  <dd className="text-sm text-muted">
                    <span className="capitalize">{flowers.join(", ")}</span>, in a {(STYLES[product.style] ?? product.style).toLowerCase()} style
                  </dd>
                </div>
              </div>
            )}
            {!isExtra && csv(product.colours).length > 0 && (
              <div className="flex gap-3">
                <span className="mt-1 flex shrink-0 -space-x-1">
                  {csv(product.colours).map((c) => (
                    <span key={c} className="size-4 rounded-full ring-2 ring-white" style={{ background: COLOURS[c] ?? "#ccc" }} />
                  ))}
                </span>
                <div>
                  <dt className="font-semibold">Colours</dt>
                  <dd className="text-sm capitalize text-muted">{csv(product.colours).join(", ")}</dd>
                </div>
              </div>
            )}
          </dl>

          {occasions.length > 0 && (
            <div className="mt-8">
              <h2 className="font-sans text-base font-bold">Often sent for</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {occasions.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/occasions/${o.slug}`} className="chip">{o.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-[1.75rem]">You might also like</h2>
          <ProductGrid products={related} columns="wide" />
        </section>
      )}
    </div>
  );
}
