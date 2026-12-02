// Preview home: the shop's home page without the signed-in "Welcome back" shelf.
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { MoodHero, type Mood } from "@/components/MoodHero";
import { ProductGrid, SectionHeader } from "@/components/ProductCard";
import { FEELINGS, type FeelingId } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { DELIVERY_OPTIONS } from "@/lib/delivery";
import { rand } from "@/lib/format";
import { currentSeason } from "@/lib/seasons";

const HERO_MOODS: { label: string; occasion: string; product: string }[] = [
  { label: "I love you", occasion: "valentines", product: "red-rose-promise" },
  { label: "I'm sorry", occasion: "sorry-my-love", product: "blush-and-bashful" },
  { label: "Thank you", occasion: "thank-you", product: "vase-of-sunshine" },
  { label: "Get well soon", occasion: "get-well", product: "gerbera-joy" },
  { label: "Congratulations", occasion: "matric-and-graduation", product: "sunflower-sunday" },
  { label: "Thinking of you", occasion: "thinking-of-you", product: "agapanthus-skies" },
  { label: "With sympathy", occasion: "sympathy", product: "lily-grace" },
  { label: "Marry me?", occasion: "the-proposal", product: "velvet-hatbox" },
];

export default async function PreviewHome() {
  const season = currentSeason();
  const [occasions, heroProducts, seasonal, bestsellers] = await Promise.all([
    prisma.occasion.findMany({ orderBy: { sortOrder: "asc" }, include: { packages: { select: { price: true } } } }),
    prisma.product.findMany({ where: { slug: { in: HERO_MOODS.map((m) => m.product) } } }),
    prisma.product.findMany({
      where: { active: true, seasons: { contains: season.id }, category: { not: "extra" } },
      orderBy: { sortOrder: "asc" },
      take: 4,
    }),
    prisma.product.findMany({ where: { active: true, bestseller: true }, orderBy: { sortOrder: "asc" }, take: 8 }),
  ]);

  const moods: Mood[] = HERO_MOODS.flatMap((m) => {
    const occasion = occasions.find((o) => o.slug === m.occasion);
    const product = heroProducts.find((p) => p.slug === m.product);
    if (!occasion || !product) return [];
    return [{
      label: m.label,
      occasionSlug: occasion.slug,
      occasionName: occasion.name,
      tagline: occasion.tagline,
      fromPrice: Math.min(...occasion.packages.map((p) => p.price)),
      product: { slug: product.slug, name: product.name, art: product.art },
    }];
  });

  const grouped = (Object.keys(FEELINGS) as FeelingId[]).map((id) => ({ id, ...FEELINGS[id], occasions: occasions.filter((o) => o.feeling === id) }));

  return (
    <>
      <MoodHero moods={moods} />

      <section className="container-page mt-12">
        <div className="gift-tag grid gap-8 overflow-hidden p-6 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="hand text-xl text-protea-deep">Not sure what they&rsquo;d love?</p>
            <h2 className="mt-1 text-[2rem] sm:text-[2.6rem]">Let them choose</h2>
            <p className="mt-3 max-w-lg text-ink/80">
              Send a private link. They pick the flowers they actually want, without ever seeing a price. Their choice comes back to you with the prices, and you pay and send.
            </p>
            <Link href="/let-them-choose" className="btn btn-primary mt-6">How it works</Link>
          </div>
          <ol className="grid gap-3">
            {[
              ["Set a budget and a message", "Choose what they can pick from and how much to spend. They only see what fits."],
              ["Share the link", "Send it on WhatsApp, SMS or email. They browse and pick, with no prices shown."],
              ["Review and send", "You see their picks with prices, add delivery and pay. They get a surprise anyway."],
            ].map(([title, body], i) => (
              <li key={title} className="flex gap-4 rounded-2xl bg-white/80 p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink font-[family-name:var(--font-display)] text-white">{i + 1}</span>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page mt-16">
        <SectionHeader
          title="Gifts for every feeling"
          intro="Curated packages for the big moments and the awkward ones. Every package comes with a handwritten card."
          action={<Link href="/occasions" className="btn btn-ghost">All occasions</Link>}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {grouped.map((g) => (
            <div key={g.id} className="rounded-[var(--radius-card)] p-5" style={{ background: g.tone }}>
              <h3 className="text-2xl">{g.label}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.occasions.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/occasions/${o.slug}`} className="chip border-transparent bg-white/80 hover:bg-white">{o.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16 py-12" style={{ background: season.tone }}>
        <div className="container-page">
          <SectionHeader
            title={`In season: ${season.name.toLowerCase()} in South Africa`}
            intro={season.intro}
            action={<Link href="/seasonal" className="btn btn-ink">Seasonal guide</Link>}
          />
          <ul className="mb-8 flex flex-wrap gap-2" aria-label={`Flowers in season this ${season.name.toLowerCase()}`}>
            {season.flowers.map((f) => (
              <li key={f.name} className="flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-sm font-medium">
                <span className="size-3 rounded-full" style={{ background: f.colour }} aria-hidden="true" />
                {f.name}
              </li>
            ))}
          </ul>
          <ProductGrid products={seasonal} columns="wide" />
        </div>
      </section>

      <section className="container-page mt-16">
        <SectionHeader title="Most sent this month" action={<Link href="/shop" className="btn btn-ghost">Shop everything</Link>} />
        <ProductGrid products={bestsellers} columns="wide" />
      </section>

      <section className="container-page mt-16">
        <div className="rounded-[var(--radius-card)] bg-white p-6 sm:p-8">
          <SectionHeader
            title="Delivered your way"
            intro="Hand-delivered by our own drivers in Johannesburg, Pretoria, Cape Town and Durban, and by courier everywhere else."
            action={<Link href="/delivery" className="btn btn-ghost">Delivery details</Link>}
          />
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {DELIVERY_OPTIONS.map((o) => (
              <li key={o.id} className="flex gap-3">
                <Icon name={o.id === "collect" ? "pin" : o.id === "same-day" ? "truck" : o.id === "midnight" ? "clock" : "calendar"} className="mt-0.5 size-5 shrink-0 text-protea" />
                <div>
                  <p className="font-semibold">
                    {o.name} <span className="font-normal text-muted">{o.fee ? rand(o.fee) : "Free"}</span>
                  </p>
                  <p className="text-sm text-muted">{o.summary}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
