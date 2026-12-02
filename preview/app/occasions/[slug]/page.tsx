// Preview occasion page: the shop's occasion page with ordering switched off.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlowerArt } from "@/components/FlowerArt";
import { Icon } from "@/components/Icon";
import { ProductGrid } from "@/components/ProductCard";
import { FEELINGS, type FeelingId } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { csv, rand } from "@/lib/format";
import { OrderingOff } from "../../../components/Notices";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  const occasions = await prisma.occasion.findMany({ select: { slug: true } });
  return occasions.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const o = await prisma.occasion.findUnique({ where: { slug }, select: { name: true, tagline: true } });
  return o ? { title: `${o.name} flowers and gifts`, description: o.tagline } : {};
}

export default async function PreviewOccasionPage({ params }: Params) {
  const { slug } = await params;
  const occasion = await prisma.occasion.findUnique({
    where: { slug },
    include: { packages: { orderBy: { sortOrder: "asc" }, include: { items: { include: { product: true } } } } },
  });
  if (!occasion) notFound();

  const suggested = await prisma.product.findMany({ where: { slug: { in: csv(occasion.suggested) }, active: true } });
  const ordered = csv(occasion.suggested).map((s) => suggested.find((p) => p.slug === s)).filter((p) => p !== undefined);
  const messages = JSON.parse(occasion.cardMessages) as string[];
  const feeling = FEELINGS[occasion.feeling as FeelingId];

  return (
    <>
      <section className="container-page pt-4 sm:pt-8">
        <Link
          href={`/occasions#${occasion.feeling}`}
          transitionTypes={["pop"]}
          className="press -ml-1 inline-flex h-9 items-center gap-0.5 rounded-full pr-2 text-[0.9375rem] text-protea"
        >
          <Icon name="chevronLeft" className="size-5" strokeWidth={2} />
          {feeling?.label ?? "Occasions"}
        </Link>
        <h1 className="mt-4 text-[2.75rem] sm:text-[4rem]">{occasion.name}</h1>
        <p className="mt-3 max-w-2xl text-[1.3125rem] font-semibold leading-snug tracking-[-0.02em] text-ink-soft">{occasion.tagline}</p>
        <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-muted">{occasion.description}</p>
        {occasion.deliveryTip && (
          <p className="surface mt-6 flex max-w-2xl gap-3.5 p-4 text-[0.9375rem] leading-relaxed">
            <Icon name="truck" className="mt-0.5 size-5 shrink-0 text-protea" />
            <span>{occasion.deliveryTip}</span>
          </p>
        )}
      </section>

      <div className="container-page">
        <section className="mt-16">
          <h2 className="text-[1.875rem] sm:text-[2.5rem]">Packages</h2>
          <div className={`mt-6 grid gap-5 ${occasion.packages.length > 2 ? "md:grid-cols-2 xl:grid-cols-3" : "md:grid-cols-2"}`}>
            {occasion.packages.map((pkg) => {
              const sum = pkg.items.reduce((n, i) => n + i.product.price * i.quantity, 0);
              const main = pkg.items.filter((i) => i.product.category !== "extra");
              const extras = pkg.items.filter((i) => i.product.category === "extra");
              return (
                <article key={pkg.id} id={pkg.slug} className="surface flex scroll-mt-32 flex-col p-4 sm:p-5">
                  <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[1.125rem] bg-mist">
                    {main[0] && (
                      <FlowerArt
                        art={main[0].product.art}
                        seed={main[0].product.slug}
                        image={main[0].product.image}
                        className={main[0].product.image ? "absolute inset-0 size-full" : "h-[92%]"}
                        title={main[0].product.name}
                      />
                    )}
                    <div className="absolute bottom-2 right-2 flex -space-x-3">
                      {[...main.slice(1), ...extras].map((i) => (
                        <span key={i.id} className="size-12 overflow-hidden rounded-full bg-white ring-[3px] ring-white" title={i.product.name}>
                          <FlowerArt art={i.product.art} seed={i.product.slug} image={i.product.image} className="size-full rounded-full" />
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="mt-5 px-1 text-[0.8125rem] font-medium text-protea">{pkg.tier}</p>
                  <h3 className="mt-0.5 px-1 text-[1.5rem] tracking-[-0.025em]">{pkg.name}</h3>
                  <p className="mt-1.5 px-1 text-[0.9375rem] leading-relaxed text-muted">{pkg.blurb}</p>
                  <ul className="mt-4 space-y-1.5 px-1 text-[0.9375rem]">
                    {pkg.items.map((i) => (
                      <li key={i.id} className="flex items-center gap-2">
                        <Icon name="check" className="size-4 shrink-0 text-leaf" strokeWidth={2.5} />
                        <Link href={`/shop/${i.product.slug}`} transitionTypes={["push"]} className="hover:text-protea">{i.product.name}</Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex items-end justify-between gap-3 px-1 pb-1 pt-6">
                    <div>
                      <p className="text-[1.5rem] font-semibold tracking-[-0.025em]">{rand(pkg.price)}</p>
                      {sum > pkg.price && <p className="text-sm text-muted">You save {rand(sum - pkg.price)}</p>}
                    </div>
                    <OrderingOff compact />
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-24 grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <h2 className="text-[1.875rem] sm:text-[2.5rem]">Stuck for words?</h2>
            <p className="mt-3 text-[1.0625rem] leading-relaxed text-muted">Borrow one of these for your card, or write your own at checkout.</p>
          </div>
          <ul className="grid gap-3">
            {messages.map((m) => (
              <li key={m} className="gift-tag hand px-5 py-4 text-[1.2rem] leading-snug">{m}</li>
            ))}
          </ul>
        </section>

        <section className="mt-24 rounded-[var(--radius-card)] bg-ink p-7 text-white sm:p-12">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="max-w-xl">
              <h2 className="text-[1.875rem] sm:text-[2.5rem]">Let them choose their own</h2>
              <p className="mt-3 text-[1.0625rem] leading-relaxed text-white/75">
                Send a {occasion.name.toLowerCase()} link. They pick from flowers within your budget, never see a price, and you pay once they&rsquo;ve chosen.
              </p>
            </div>
            <Link href="/let-them-choose" transitionTypes={["push"]} className="btn btn-lg bg-white text-ink hover:bg-white/90">
              <Icon name="link" className="size-5" />
              How it works
            </Link>
          </div>
        </section>

        {ordered.length > 0 && (
          <section className="mt-24">
            <h2 className="mb-8 text-[1.875rem] sm:text-[2.5rem]">Or send a single gift</h2>
            <ProductGrid products={ordered} columns="wide" />
          </section>
        )}
      </div>
    </>
  );
}
