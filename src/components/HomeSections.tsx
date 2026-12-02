// The home page's sections, shared by the shop and its static preview.
import Link from "next/link";
import { FEELINGS, type FeelingId } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { DELIVERY_OPTIONS } from "@/lib/delivery";
import { rand } from "@/lib/format";
import { currentSeason } from "@/lib/seasons";
import { Icon } from "./Icon";
import type { Mood } from "./MoodHero";
import { ProductGrid, SectionHeader } from "./ProductCard";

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

/** Hero products get the photo morph in the hero, so grids on the home page leave it to them. */
export const HERO_SLUGS = HERO_MOODS.map((m) => m.product);

export async function loadHome() {
  const season = currentSeason();
  const [occasions, heroProducts, seasonal, bestsellers] = await Promise.all([
    prisma.occasion.findMany({ orderBy: { sortOrder: "asc" }, include: { packages: { select: { price: true } } } }),
    prisma.product.findMany({ where: { slug: { in: HERO_SLUGS } } }),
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
      product: { slug: product.slug, name: product.name, art: product.art, image: product.image },
    }];
  });

  const feelings = (Object.keys(FEELINGS) as FeelingId[]).map((id) => ({
    id,
    ...FEELINGS[id],
    occasions: occasions.filter((o) => o.feeling === id).map((o) => ({ slug: o.slug, name: o.name })),
  }));

  // A product shown twice on one page can't carry the photo morph twice.
  const seasonalSlugs = seasonal.map((p) => p.slug);
  const repeatSlugs = [...HERO_SLUGS, ...seasonalSlugs];

  return { season, moods, feelings, seasonal, bestsellers, noMorph: { seasonal: HERO_SLUGS, bestsellers: repeatSlugs } };
}

type HomeData = Awaited<ReturnType<typeof loadHome>>;

export function LetThemChooseBand({ cta }: { cta: string }) {
  const steps = [
    ["Set a budget and a message", "Choose what they can pick from and how much to spend. They only see what fits."],
    ["Share the link", "Send it on WhatsApp, SMS or email. They browse and pick, with no prices shown."],
    ["Review and send", "You see their picks with prices, add delivery and pay. They still get a surprise."],
  ];
  return (
    <section className="container-page mt-24 sm:mt-32">
      <div className="surface grid gap-10 p-7 sm:p-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
        <div>
          <h2 className="text-[2.125rem] sm:text-[3rem]">Let them choose</h2>
          <p className="mt-4 max-w-lg text-[1.1875rem] leading-relaxed text-ink-soft">
            Not sure what they&rsquo;d love? Send a private link. They pick the flowers they actually want, without ever seeing a price. Their choice comes back to you, and you pay and send.
          </p>
          <Link href="/let-them-choose" transitionTypes={["push"]} className="btn btn-primary btn-lg mt-8">
            {cta}
          </Link>
        </div>
        <ol className="rows rounded-[1.125rem] bg-mist px-5">
          {steps.map(([title, body], i) => (
            <li key={title} className="flex gap-4 py-5">
              <span className="w-5 shrink-0 text-[1.0625rem] font-semibold text-protea tabular-nums">{i + 1}</span>
              <div>
                <p className="font-semibold tracking-[-0.015em]">{title}</p>
                <p className="mt-0.5 text-[0.9375rem] leading-relaxed text-muted">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function FeelingsSection({ feelings }: { feelings: HomeData["feelings"] }) {
  return (
    <section className="container-page mt-24 sm:mt-32">
      <SectionHeader
        title="Gifts for every feeling"
        intro="Curated packages for the big moments and the awkward ones. Every package comes with a handwritten card."
        action={<Link href="/occasions" transitionTypes={["push"]} className="btn btn-ghost">All occasions</Link>}
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {feelings.map((g) => (
          <div key={g.id} className="surface p-6 sm:p-7">
            <h3 className="text-[1.3125rem] tracking-[-0.022em]">{g.label}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {g.occasions.map((o) => (
                <li key={o.slug}>
                  <Link href={`/occasions/${o.slug}`} transitionTypes={["push"]} className="chip bg-mist shadow-none hover:bg-sage hover:shadow-none">
                    {o.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function SeasonSection({ season, products, noMorph }: { season: HomeData["season"]; products: HomeData["seasonal"]; noMorph: string[] }) {
  return (
    <section className="container-page mt-24 sm:mt-32">
      <SectionHeader
        title={`In season: ${season.name.toLowerCase()} in South Africa`}
        intro={season.intro}
        action={<Link href="/seasonal" transitionTypes={["push"]} className="btn btn-ghost">Seasonal guide</Link>}
      />
      <ul className="-mt-2 mb-9 flex flex-wrap gap-x-5 gap-y-2" aria-label={`Flowers in season this ${season.name.toLowerCase()}`}>
        {season.flowers.map((f) => (
          <li key={f.name} className="flex items-center gap-2 text-[0.9375rem] text-ink-soft">
            <span className="size-2.5 rounded-full ring-1 ring-black/10" style={{ background: f.colour }} aria-hidden="true" />
            {f.name}
          </li>
        ))}
      </ul>
      <ProductGrid products={products} columns="wide" noMorph={noMorph} />
    </section>
  );
}

export function BestsellersSection({ products, noMorph }: { products: HomeData["bestsellers"]; noMorph: string[] }) {
  return (
    <section className="container-page mt-24 sm:mt-32">
      <SectionHeader title="Most sent this month" action={<Link href="/shop" className="btn btn-ghost">Shop everything</Link>} />
      <ProductGrid products={products} columns="wide" noMorph={noMorph} />
    </section>
  );
}

export function DeliverySection() {
  return (
    <section className="container-page mt-24 sm:mt-32">
      <div className="surface p-7 sm:p-12">
        <SectionHeader
          title="Delivered your way"
          intro="Hand-delivered by our own drivers in Johannesburg, Pretoria, Cape Town and Durban, and by courier everywhere else."
          action={<Link href="/delivery" transitionTypes={["push"]} className="btn btn-ghost">Delivery details</Link>}
        />
        <ul className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {DELIVERY_OPTIONS.map((o) => (
            <li key={o.id} className="flex gap-3.5">
              <Icon name={o.id === "collect" ? "pin" : o.id === "same-day" ? "truck" : o.id === "midnight" ? "clock" : "calendar"} className="mt-0.5 size-6 shrink-0 text-protea" />
              <div>
                <p className="font-semibold tracking-[-0.015em]">
                  {o.name} <span className="font-normal text-muted">{o.fee ? rand(o.fee) : "Free"}</span>
                </p>
                <p className="mt-0.5 text-[0.9375rem] leading-relaxed text-muted">{o.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
