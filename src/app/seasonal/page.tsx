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
      <section style={{ background: season.tone }}>
        <div className="container-page py-10 sm:py-14">
          <nav aria-label="Seasons" className="flex flex-wrap gap-2">
            {SEASON_ORDER.map((id) => (
              <Link key={id} href={id === now.id ? "/seasonal" : `/seasonal?season=${id}`} className="chip" data-active={id === season.id} aria-current={id === season.id ? "page" : undefined}>
                {SEASONS[id].name}
                {id === now.id && <span className="text-xs opacity-75">(now)</span>}
              </Link>
            ))}
          </nav>
          <h1 className="mt-6 text-[2.5rem] sm:text-[3.4rem]">
            {isNow ? `${season.name} is here` : `${season.name} flowers`}
          </h1>
          <p className="mt-1 text-lg font-semibold text-ink/80">{season.months}</p>
          <p className="mt-3 max-w-2xl text-ink/85">{season.intro}</p>
          {!isNow && (
            <p className="mt-4 max-w-2xl rounded-2xl bg-white/70 p-4 text-sm">
              These flowers aren&rsquo;t at their peak yet. You can still order now, and we&rsquo;ll use the closest seasonal match until they are.
            </p>
          )}
        </div>
      </section>

      <div className="container-page">
        <section className="mt-10">
          <h2 className="text-[1.75rem] sm:text-[2.1rem]">What&rsquo;s blooming</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {season.flowers.map((f) => (
              <article key={f.name} className="rounded-[var(--radius-card)] bg-white p-5">
                <div className="flex items-center gap-3">
                  <span className="size-10 rounded-full" style={{ background: f.colour, boxShadow: "inset 0 0 0 1px rgba(0,0,0,.08)" }} aria-hidden="true" />
                  <h3 className="font-sans text-lg font-bold">{f.name}</h3>
                </div>
                <p className="mt-3 text-[0.95rem]">{f.note}</p>
                <p className="mt-3 border-t border-line pt-3 text-sm text-muted">
                  <span className="font-semibold text-ink">Care: </span>
                  {f.care}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="mb-6 text-[1.75rem] sm:text-[2.1rem]">{isNow ? "In season to send now" : `Bouquets for ${season.name.toLowerCase()}`}</h2>
          {products.length ? (
            <ProductGrid products={products} />
          ) : (
            <p className="text-muted">Our {season.name.toLowerCase()} range is being finalised. Check back soon.</p>
          )}
        </section>

        <section className="mt-14">
          <Link href={upcoming.id === now.id ? "/seasonal" : `/seasonal?season=${upcoming.id}`} className="block rounded-[var(--radius-card)] p-6 sm:p-8" style={{ background: upcoming.tone }}>
            <p className="text-sm font-semibold text-ink/70">Coming next</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-[1.75rem]">{upcoming.name}, {upcoming.months.toLowerCase()}</p>
            <p className="mt-2 max-w-2xl text-ink/80">{upcoming.flowers.slice(0, 3).map((f) => f.name).join(", ")} and more.</p>
          </Link>
        </section>
      </div>
    </>
  );
}
