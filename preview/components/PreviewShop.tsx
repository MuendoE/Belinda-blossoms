"use client";

// The shop's filters, run in the browser because the preview has no server.
// Understands the same ?category=&colour=&price=&season=&q= links as the real shop.

import { useSearchParams } from "next/navigation";
import { startTransition, useEffect, useMemo, useState, ViewTransition } from "react";
import { Icon } from "@/components/Icon";
import { ProductGrid, type CardProduct } from "@/components/ProductCard";
import { CATEGORIES, COLOURS, type CategoryId } from "@/lib/catalog";

export type ShopProduct = CardProduct & { category: string; colours: string; flowers: string; sortOrder: number };

const PRICES = {
  "under-500": { label: "Under R500", test: (p: number) => p < 500 },
  "500-900": { label: "R500 to R900", test: (p: number) => p >= 500 && p <= 900 },
  "over-900": { label: "Over R900", test: (p: number) => p > 900 },
} as const;

const SORTS = { popular: "Most popular", "price-asc": "Price, low to high", "price-desc": "Price, high to low" } as const;

type Filters = { q: string; category: string; colour: string; price: string; season: string; sort: string };

function fromParams(p: URLSearchParams): Filters {
  return {
    q: p.get("q") ?? "",
    category: p.get("category") ?? "",
    colour: p.get("colour") ?? "",
    price: p.get("price") ?? "",
    season: p.get("season") ?? "",
    sort: p.get("sort") ?? "",
  };
}

type ViewProps = { products: ShopProduct[]; seasonId: string; seasonName: string };

/** Reads filters from the link (e.g. the footer's /shop?category=plant). Needs a Suspense boundary. */
export function PreviewShop(props: ViewProps) {
  const params = useSearchParams();
  return <ShopView {...props} initial={fromParams(params)} />;
}

const NO_FILTERS: Filters = { q: "", category: "", colour: "", price: "", season: "", sort: "" };

export function ShopView({ products, seasonId, seasonName, initial = NO_FILTERS }: ViewProps & { initial?: Filters }) {
  const [f, setF] = useState<Filters>(initial);
  // Follow a new link while already on the shop.
  const initialKey = JSON.stringify(initial);
  useEffect(() => setF(JSON.parse(initialKey) as Filters), [initialKey]);

  // Filter taps run as transitions, so the results dissolve and shared bouquets glide.
  // Typing in search updates at once, without animation.
  const set = (patch: Partial<Filters>) => {
    const apply = () => setF((cur) => ({ ...cur, ...patch }));
    if ("q" in patch) apply();
    else startTransition(apply);
  };
  const toggle = (k: keyof Filters, v: string) => set({ [k]: f[k] === v ? "" : v });

  const shown = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const list = products.filter((p) => {
      if (f.category && f.category in CATEGORIES ? p.category !== f.category : p.category === "extra") return false;
      if (f.colour && !p.colours.split(",").includes(f.colour)) return false;
      if (f.price && f.price in PRICES && !PRICES[f.price as keyof typeof PRICES].test(p.price)) return false;
      if (f.season === "now" && !p.seasons.split(",").includes(seasonId)) return false;
      if (q) {
        const hay = `${p.name} ${p.flowers} ${p.colours} ${p.shortDescription}`.toLowerCase();
        if (!hay.includes(q.replace(/s$/, ""))) return false;
      }
      return true;
    });
    if (f.sort === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (f.sort === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort((a, b) => Number(b.bestseller) - Number(a.bestseller) || a.sortOrder - b.sortOrder);
  }, [products, f, seasonId]);

  const title = f.q
    ? `Results for “${f.q}”`
    : f.category && f.category in CATEGORIES
      ? CATEGORIES[f.category as CategoryId].label
      : f.season === "now"
        ? `In season this ${seasonName.toLowerCase()}`
        : "Shop flowers and gifts";

  return (
    <div className="container-page pt-10 sm:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-[2.75rem] sm:text-[4rem]">{title}</h1>
          <p className="mt-2 text-[1.0625rem] text-muted">{shown.length} {shown.length === 1 ? "gift" : "gifts"}</p>
        </div>
        <div role="search" className="relative w-full sm:w-80">
          <label htmlFor="shop-search" className="sr-only">Search the shop</label>
          <input
            id="shop-search"
            type="search"
            value={f.q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder="Search by flower, colour or name"
            className="field rounded-full pl-10"
          />
          <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        </div>
      </div>

      <div className="mt-8 space-y-2.5">
        <FilterRow label="Type">
          <button type="button" className="chip" data-active={!f.category} onClick={() => set({ category: "" })}>All flowers and gifts</button>
          {(Object.keys(CATEGORIES) as CategoryId[]).map((c) => (
            <button key={c} type="button" className="chip" data-active={f.category === c} onClick={() => toggle("category", c)}>{CATEGORIES[c].label}</button>
          ))}
        </FilterRow>
        <FilterRow label="Colour">
          {Object.entries(COLOURS).map(([c, hex]) => (
            <button key={c} type="button" className="chip capitalize" data-active={f.colour === c} onClick={() => toggle("colour", c)}>
              <span className="size-3.5 rounded-full ring-1 ring-black/10" style={{ background: hex }} aria-hidden="true" />
              {c}
            </button>
          ))}
        </FilterRow>
        <FilterRow label="Price">
          <button type="button" className="chip" data-active={f.season === "now"} onClick={() => toggle("season", "now")}>In season</button>
          {Object.entries(PRICES).map(([id, p]) => (
            <button key={id} type="button" className="chip" data-active={f.price === id} onClick={() => toggle("price", id)}>{p.label}</button>
          ))}
        </FilterRow>
      </div>

      <div className="mt-8 border-t border-black/[0.08] pt-5">
        <div className="inline-flex max-w-full gap-0.5 overflow-x-auto whitespace-nowrap rounded-full bg-black/[0.055] p-1 text-[0.875rem] [scrollbar-width:none]">
        {Object.entries(SORTS).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={(f.sort || "popular") === id}
            className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${(f.sort || "popular") === id ? "bg-white text-ink shadow-[0_1px_3px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.04)]" : "text-ink/60 hover:text-ink"}`}
            onClick={() => set({ sort: id === "popular" ? "" : id })}
          >
            {label}
          </button>
        ))}
        </div>
      </div>

      <ViewTransition key={JSON.stringify(f)} enter="fade" exit="fade" default="none">
        <div className="mt-8">
          {shown.length ? (
            <ProductGrid products={shown} />
          ) : (
            <div className="surface p-10 text-center">
              <p className="text-[1.1875rem] font-semibold">Nothing matches those filters.</p>
              <button type="button" className="btn btn-ink mt-6" onClick={() => set(NO_FILTERS)}>
                Show everything
              </button>
            </div>
          )}
        </div>
      </ViewTransition>
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2 sm:grid-cols-[7rem_1fr] sm:items-center">
      <p className="text-[0.875rem] text-muted">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
