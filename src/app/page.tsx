import Link from "next/link";
import { FlowerArt } from "@/components/FlowerArt";
import { BestsellersSection, DeliverySection, FeelingsSection, LetThemChooseBand, loadHome, SeasonSection } from "@/components/HomeSections";
import { MoodHero } from "@/components/MoodHero";
import { ProductCard } from "@/components/ProductCard";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { firstName, prettyDate } from "@/lib/format";
import { recommendFor, upcomingDates } from "@/lib/personalise";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, home] = await Promise.all([getCurrentUser(), loadHome()]);

  return (
    <>
      <MoodHero moods={home.moods} />
      {user && <PersonalShelf userId={user.id} name={user.name} />}
      <LetThemChooseBand cta="Send a choice link" />
      <FeelingsSection feelings={home.feelings} />
      <SeasonSection season={home.season} products={home.seasonal} noMorph={home.noMorph.seasonal} />
      <BestsellersSection products={home.bestsellers} noMorph={home.noMorph.bestsellers} />
      <DeliverySection />
    </>
  );
}

async function PersonalShelf({ userId, name }: { userId: string; name: string }) {
  const [{ picks, taste }, upcoming, waiting] = await Promise.all([
    recommendFor(userId, 6),
    upcomingDates(userId, 30),
    prisma.giftLink.findMany({ where: { userId, status: "chosen" }, include: { items: { include: { product: true } } }, orderBy: { chosenAt: "desc" } }),
  ]);

  if (!picks.length && !upcoming.length && !waiting.length) return null;

  return (
    <section className="container-page mt-24 sm:mt-32">
      <h2 className="text-[1.875rem] sm:text-[2.5rem]">Welcome back, {firstName(name)}</h2>
      {taste.orderCount > 0 && (
        <p className="mt-2 text-muted">
          {taste.orderCount} {taste.orderCount === 1 ? "order" : "orders"} in, we&rsquo;re learning what you love.{" "}
          <Link href="/account" className="link">See your profile</Link>
        </p>
      )}

      {(waiting.length > 0 || upcoming.length > 0) && (
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {waiting.map((g) => (
            <Link key={g.id} href={`/account/gift-links/${g.id}`} className="press surface flex items-center gap-4 p-4 ring-2 ring-protea">
              <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-protea-tint">
                {g.items[0] && <FlowerArt art={g.items[0].product.art} seed={g.items[0].product.slug} image={g.items[0].product.image} className="size-full p-1" />}
              </div>
              <div className="min-w-0">
                <p className="font-semibold">{g.recipientName} has made their choice</p>
                <p className="truncate text-sm text-muted">{g.items.map((i) => i.product.name).join(", ")}</p>
                <p className="mt-1 text-sm font-medium text-protea">Review prices and send</p>
              </div>
            </Link>
          ))}
          {upcoming.slice(0, 3).map((u) => (
            <Link
              key={u.id}
              href={u.occasionSlug ? `/occasions/${u.occasionSlug}` : "/occasions"}
              className="press surface flex items-center gap-4 p-4"
            >
              <div className="grid size-16 shrink-0 place-items-center rounded-xl bg-pollen-tint text-center">
                <span className="text-2xl font-semibold leading-none tracking-[-0.03em]">{u.daysAway}</span>
                <span className="text-[0.7rem] font-semibold text-muted">{u.daysAway === 1 ? "day" : "days"}</span>
              </div>
              <div>
                <p className="font-semibold">{u.label}</p>
                <p className="text-sm text-muted">
                  {prettyDate(u.date)}
                  {u.recipientName ? ` for ${u.recipientName}` : ""}
                </p>
                <p className="mt-1 text-sm font-medium text-protea">Find something</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {picks.length > 0 && (
        <div className="mt-8">
          <h3 className="text-[1.3125rem] tracking-[-0.022em]">Picked for you</h3>
          <div className="scroll-row mt-4 -mx-4 px-4 sm:mx-0 sm:px-0">
            {picks.map(({ product, reason }) => (
              <div key={product.slug} className="w-[44vw] max-w-56 sm:w-56">
                <ProductCard product={product} reason={reason} morph={false} />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
