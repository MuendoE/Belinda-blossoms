import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { toggleProduct } from "@/app/actions/admin";
import { Icon } from "@/components/Icon";
import { ProductArt } from "@/components/ProductCard";
import { requireAdmin } from "@/lib/auth";
import { CATEGORIES, type CategoryId } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { csv, rand } from "@/lib/format";
import { SEASONS, type SeasonId } from "@/lib/seasons";
import { SubmitButton } from "../_components/Buttons";

export const metadata: Metadata = { title: "Products" };

type Search = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const SHOW = { all: "All", active: "In the shop", hidden: "Hidden" } as const;
type Show = keyof typeof SHOW;

function href(params: { category?: string; show?: string; q?: string }) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v && v !== "all") sp.set(k, v);
  const s = sp.toString();
  return `/admin/products${s ? `?${s}` : ""}`;
}

function Toggle({ id, field, on, label }: { id: string; field: "active" | "bestseller"; on: boolean; label: string }) {
  return (
    <form action={toggleProduct}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value={field} />
      <input type="hidden" name="value" value={String(!on)} />
      <SubmitButton className="chip min-h-11" aria-pressed={on}>
        {on && <Icon name="check" className="size-4" strokeWidth={2.4} />}
        {label}
      </SubmitButton>
    </form>
  );
}

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin("/admin/products");
  const sp = await searchParams;
  const category = one(sp.category);
  const cat = category && category in CATEGORIES ? (category as CategoryId) : undefined;
  const showParam = one(sp.show);
  const show: Show = showParam === "active" || showParam === "hidden" ? showParam : "all";
  const q = one(sp.q)?.trim().slice(0, 60) ?? "";

  const where: Prisma.ProductWhereInput = {
    ...(cat ? { category: cat } : {}),
    ...(show === "active" ? { active: true } : show === "hidden" ? { active: false } : {}),
    ...(q ? { OR: [{ name: { contains: q } }, { slug: { contains: q.toLowerCase() } }, { flowers: { contains: q.toLowerCase() } }] } : {}),
  };
  const [products, hiddenCount] = await Promise.all([
    prisma.product.findMany({ where, orderBy: [{ category: "asc" }, { sortOrder: "asc" }] }),
    prisma.product.count({ where: { active: false } }),
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <form action="/admin/products" role="search" className="relative w-full sm:w-72">
          {cat && <input type="hidden" name="category" value={cat} />}
          {show !== "all" && <input type="hidden" name="show" value={show} />}
          <label htmlFor="product-search" className="sr-only">Search products</label>
          <input id="product-search" name="q" type="search" defaultValue={q} placeholder="Search by name or flower" className="field rounded-full pl-10" />
          <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        </form>
        <div className="flex gap-2" role="group" aria-label="Show">
          {(Object.keys(SHOW) as Show[]).map((s) => (
            <Link key={s} href={href({ category: cat, show: s, q })} className="chip" aria-current={show === s ? "true" : undefined}>
              {SHOW[s]}
              {s === "hidden" && hiddenCount > 0 && <span className="text-xs opacity-75">{hiddenCount}</span>}
            </Link>
          ))}
        </div>
      </div>

      <nav aria-label="Category" className="scroll-row mt-4">
        <Link href={href({ show, q })} className="chip" aria-current={!cat ? "true" : undefined}>All categories</Link>
        {(Object.keys(CATEGORIES) as CategoryId[]).map((c) => (
          <Link key={c} href={href({ category: c, show, q })} className="chip" aria-current={cat === c ? "true" : undefined}>
            {CATEGORIES[c].label}
          </Link>
        ))}
      </nav>

      <p className="mt-5 text-sm text-muted">
        {products.length} product{products.length === 1 ? "" : "s"}. Tap a switch to change it straight away, or edit for price, words, photo and seasons.
      </p>

      {products.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-white p-8 text-center text-muted">No products match. <Link href="/admin/products" className="font-semibold text-leaf underline">Clear the filters</Link></p>
      ) : (
        <ul className="mt-3 space-y-3">
          {products.map((p) => {
            const seasons = csv(p.seasons) as SeasonId[];
            return (
              <li key={p.id} className={`flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl p-3 sm:p-4 ${p.active ? "bg-white" : "bg-white/60"}`}>
                <Link href={`/admin/products/${p.id}`} className="flex min-w-[14rem] flex-1 items-center gap-4">
                  <ProductArt product={p} className={`size-16 shrink-0 rounded-xl ${p.active ? "" : "opacity-50 grayscale"}`} />
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug">{p.name}</span>
                    <span className="block text-sm text-muted">
                      {CATEGORIES[p.category as CategoryId]?.single ?? p.category} · <span className="font-semibold text-ink">{rand(p.price)}</span>
                      {p.image && " · photo"}
                    </span>
                    <span className="mt-1 flex flex-wrap gap-1">
                      {seasons.length === 0 ? (
                        <span className="rounded-full bg-mist px-2 py-px text-xs font-medium text-muted">All year</span>
                      ) : (
                        seasons.map((s) => (
                          <span key={s} className="rounded-full px-2 py-px text-xs font-medium" style={{ background: SEASONS[s]?.tone }}>
                            {SEASONS[s]?.name ?? s}
                          </span>
                        ))
                      )}
                    </span>
                  </span>
                </Link>
                <div className="flex flex-wrap items-center gap-2">
                  <Toggle id={p.id} field="active" on={p.active} label="In shop" />
                  <Toggle id={p.id} field="bestseller" on={p.bestseller} label="Bestseller" />
                  <Link href={`/admin/products/${p.id}`} className="btn btn-ink min-h-11 px-5">Edit</Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
