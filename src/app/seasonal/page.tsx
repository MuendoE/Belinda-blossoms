import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { prisma } from "@/lib/db";
import { SEASONS, SEASON_ORDER, currentSeason, nextSeason, type SeasonId } from "@/lib/seasons";

export const metadata: Metadata = { title: "Seasonal flowers in South Africa" };

export default async function SeasonalPage({ searchParams }: { searchParams: Promise<{ season?: string }> }) {
  const { season: requested } = await searchParams;
  const now = currentSeason();
  const season = requested && requested in SEASONS ? SEASONS[requested as SeasonId] : now;
  const isNow = season.id === now.id;
  const upcoming = nextSeason(season.id);

  const products = await prisma.product.findMany({
    where: { active: true, seasons: { contains: season.id }, category: { not: "extra" } },
    orderBy: [{ bestseller: "desc" }, { sortOrder: "asc" }],
  });

  return (
    <>
      <section className="container-page pt-10 sm:pt-16">
        <nav aria-label="Seasons" className="inline-flex gap-0.5 rounded-full bg-black/[0.055] p-1">
          {SEASON_ORDER.map((id) => (
            <Link
              key={id}
              href={id === now.id ? "/seasonal" : `/seasonal?season=${id}`}
              aria-current={id === season.id ? "page" : undefined}
              className="press flex h-9 items-center gap-1 rounded-full px-4 text-[0.9375rem] font-medium text-ink/60 transition-colors hover:text-ink aria-[current=page]:bg-white aria-[current=page]:text-ink aria-[current=page]:shadow-[0_1px_3px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.04)]"
            >
              {SEASONS[id].name}
              {id === now.id && <span className="size-1.5 rounded-full bg-protea" aria-label="(now)" />}
            </Link>
          ))}
        </nav>
        <h1 className="mt-8 text-[2.75rem] sm:text-[4rem]">{isNow ? `${season.name} is here` : `${season.name} flowers`}</h1>
        <p className="mt-2 text-[1.3125rem] font-semibold tracking-[-0.02em] text-ink-soft">{season.months}</p>
        <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-muted">{season.intro}</p>
        {!isNow && (
          <p className="surface mt-6 max-w-2xl p-4 text-[0.9375rem] leading-relaxed">
            These flowers aren&rsquo;t at their peak yet. You can still order now, and we&rsquo;ll use the closest seasonal match until they are.
          </p>
        )}
      </section>

      <div className="container-page">
        <section className="mt-16">
          <h2 className="text-[1.875rem] sm:text-[2.5rem]">What&rsquo;s blooming</h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {season.flowers.map((f) => (
              <article key={f.name} className="surface p-6">
                <div className="flex items-center gap-3">
                  <span className="size-10 rounded-full" style={{ background: f.colour, boxShadow: "inset 0 0 0 1px rgba(0,0,0,.08)" }} aria-hidden="true" />
                  <h3 className="font-sans text-[1.1875rem] font-semibold tracking-[-0.02em]">{f.name}</h3>
                </div>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">{f.note}</p>
                <p className="mt-4 border-t border-black/[0.07] pt-4 text-[0.875rem] leading-relaxed text-muted">
                  <span className="font-medium text-ink">Care: </span>
                  {f.care}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-24">
          <h2 className="mb-8 text-[1.875rem] sm:text-[2.5rem]">{isNow ? "In season to send now" : `Bouquets for ${season.name.toLowerCase()}`}</h2>
          {products.length ? (
            <ProductGrid products={products} />
          ) : (
            <p className="text-muted">Our {season.name.toLowerCase()} range is being finalised. Check back soon.</p>
          )}
        </section>

        <section className="mt-24">
          <Link href={upcoming.id === now.id ? "/seasonal" : `/seasonal?season=${upcoming.id}`} className="press surface block p-7 sm:p-10">
            <p className="text-[0.9375rem] font-medium text-protea">Coming next</p>
            <p className="mt-1 text-[1.875rem] font-semibold tracking-[-0.028em]">{upcoming.name}, {upcoming.months.toLowerCase()}</p>
            <p className="mt-2 max-w-2xl text-muted">{upcoming.flowers.slice(0, 3).map((f) => f.name).join(", ")} and more.</p>
          </Link>
        </section>
      </div>
    </>
  );
}
