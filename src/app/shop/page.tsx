import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import type { Prisma } from "@prisma/client";
import { Icon } from "@/components/Icon";
import { ProductGrid } from "@/components/ProductCard";
import { CATEGORIES, COLOURS, STYLES, type CategoryId } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { currentSeason } from "@/lib/seasons";

export const metadata: Metadata = { title: "Shop flowers, plants and gifts" };

const PRICES = {
  "under-500": { label: "Under R500", where: { lt: 500 } },
  "500-900": { label: "R500 to R900", where: { gte: 500, lte: 900 } },
  "over-900": { label: "Over R900", where: { gt: 900 } },
} as const;

const SORTS = {
  popular: "Most popular",
  "price-asc": "Price, low to high",
  "price-desc": "Price, high to low",
} as const;

type Search = Record<string, string | string[] | undefined>;

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const q = one(sp.q)?.trim().slice(0, 60) ?? "";
  const category = one(sp.category) as CategoryId | undefined;
  const colour = one(sp.colour);
  const style = one(sp.style);
  const price = one(sp.price) as keyof typeof PRICES | undefined;
  const sort = (one(sp.sort) as keyof typeof SORTS) ?? "popular";
  const inSeason = one(sp.season) === "now";
  const season = currentSeason();

  const where: Prisma.ProductWhereInput = { active: true };
  if (category && category in CATEGORIES) where.category = category;
  else where.category = { notIn: ["extra"] };
  if (colour && colour in COLOURS) where.colours = { contains: colour };
  if (style && style in STYLES) where.style = style;
  if (price && price in PRICES) where.price = PRICES[price].where;
  if (inSeason) where.seasons = { contains: season.id };
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { flowers: { contains: q.toLowerCase().replace(/s$/, "") } },
      { colours: { contains: q.toLowerCase() } },
      { shortDescription: { contains: q } },
    ];
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    sort === "price-asc" ? [{ price: "asc" }] : sort === "price-desc" ? [{ price: "desc" }] : [{ bestseller: "desc" }, { sortOrder: "asc" }];

  const products = await prisma.product.findMany({ where, orderBy });

  const current = { q, category, colour, style, price, sort: sort === "popular" ? undefined : sort, season: inSeason ? "now" : undefined };
  const href = (patch: Partial<typeof current>) => {
    const next = { ...current, ...patch };
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) params.set(k, v);
    const s = params.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  const title = q
    ? `Results for “${q}”`
    : category && category in CATEGORIES
      ? CATEGORIES[category].label
      : inSeason
        ? `In season this ${season.name.toLowerCase()}`
        : "Shop flowers and gifts";

  return (
    <div className="container-page pt-10 sm:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-[2.75rem] sm:text-[4rem]">{title}</h1>
          <p className="mt-2 text-[1.0625rem] text-muted">
            {products.length} {products.length === 1 ? "gift" : "gifts"}
          </p>
        </div>
        <form action="/shop" role="search" className="relative w-full sm:w-80">
          {category && <input type="hidden" name="category" value={category} />}
          <label htmlFor="shop-search" className="sr-only">Search the shop</label>
          <input
            id="shop-search"
            name="q"
            type="search"
            defaultValue={q}
            autoFocus={one(sp.focus) === "search"}
            placeholder="Search by flower, colour or name"
            className="field rounded-full pl-10"
          />
          <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        </form>
      </div>

      <div className="mt-8 space-y-2.5">
        <FilterRow label="Type">
          <FilterChip href={href({ category: undefined })} active={!category}>All flowers and gifts</FilterChip>
          {(Object.keys(CATEGORIES) as CategoryId[]).map((c) => (
            <FilterChip key={c} href={href({ category: c })} active={category === c}>{CATEGORIES[c].label}</FilterChip>
          ))}
        </FilterRow>
        <FilterRow label="Colour">
          {Object.entries(COLOURS).map(([name, hex]) => (
            <FilterChip key={name} href={href({ colour: colour === name ? undefined : name })} active={colour === name}>
              <span className="size-3.5 rounded-full ring-1 ring-black/10" style={{ background: hex }} aria-hidden="true" />
              <span className="capitalize">{name}</span>
            </FilterChip>
          ))}
        </FilterRow>
        <FilterRow label="Price and style">
          <FilterChip href={href({ season: inSeason ? undefined : "now" })} active={inSeason}>In season</FilterChip>
          {(Object.keys(PRICES) as (keyof typeof PRICES)[]).map((p) => (
            <FilterChip key={p} href={href({ price: price === p ? undefined : p })} active={price === p}>{PRICES[p].label}</FilterChip>
          ))}
          {Object.entries(STYLES).map(([id, label]) => (
            <FilterChip key={id} href={href({ style: style === id ? undefined : id })} active={style === id}>{label}</FilterChip>
          ))}
        </FilterRow>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.08] pt-5">
        <div className="inline-flex max-w-full gap-0.5 overflow-x-auto whitespace-nowrap rounded-full bg-black/[0.055] p-1 text-[0.875rem] [scrollbar-width:none]">
          {(Object.keys(SORTS) as (keyof typeof SORTS)[]).map((s) => (
            <Link key={s} href={href({ sort: s === "popular" ? undefined : s })} scroll={false}
              className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${sort === s ? "bg-white text-ink shadow-[0_1px_3px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.04)]" : "text-ink/60 hover:text-ink"}`} aria-current={sort === s ? "true" : undefined}>
              {SORTS[s]}
            </Link>
          ))}
        </div>
        {(colour || style || price || inSeason || q) && (
          <Link href={category ? `/shop?category=${category}` : "/shop"} scroll={false} className="link text-[0.9375rem]">
            Clear filters
          </Link>
        )}
      </div>

      {/* New results dissolve in; a bouquet in both the old and new results glides to its new place. */}
      <ViewTransition key={href({})} enter="fade" exit="fade" default="none">
        <div className="mt-8">
          {products.length ? (
            <ProductGrid products={products} />
          ) : (
            <div className="surface p-10 text-center">
              <p className="text-[1.1875rem] font-semibold">Nothing matches those filters.</p>
              <p className="mt-1 text-muted">Remove a filter or try a different flower.</p>
              <Link href="/shop" scroll={false} className="btn btn-ink mt-6">Show everything</Link>
            </div>
          )}
        </div>
      </ViewTransition>
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="hidden w-28 shrink-0 text-[0.875rem] text-muted lg:block">{label}</span>
      <div className="scroll-row -mx-4 px-4 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label={label}>
        {children}
      </div>
    </div>
  );
}

function FilterChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} className="chip" data-active={active} aria-current={active ? "true" : undefined} scroll={false}>
      {children}
    </Link>
  );
}
