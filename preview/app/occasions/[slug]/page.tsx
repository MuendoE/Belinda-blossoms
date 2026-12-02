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
      <section style={{ background: occasion.tone }}>
        <div className="container-page py-10 sm:py-14">
          <Link href={`/occasions#${occasion.feeling}`} className="text-sm font-semibold text-ink/70 hover:text-ink">{feeling?.label}</Link>
          <h1 className="mt-2 text-[2.5rem] sm:text-[3.4rem]">{occasion.name}</h1>
          <p className="mt-2 text-xl font-semibold text-ink/85">{occasion.tagline}</p>
          <p className="mt-3 max-w-2xl text-ink/80">{occasion.description}</p>
          {occasion.deliveryTip && (
            <p className="mt-5 flex max-w-2xl gap-3 rounded-2xl bg-white/70 p-4 text-sm">
              <Icon name="truck" className="size-5 shrink-0 text-protea" />
              <span>{occasion.deliveryTip}</span>
            </p>
          )}
        </div>
      </section>

      <div className="container-page">
        <section className="mt-10">
          <h2 className="text-[1.75rem] sm:text-[2.1rem]">Packages</h2>
          <div className={`mt-6 grid gap-5 ${occasion.packages.length > 2 ? "md:grid-cols-2 xl:grid-cols-3" : "md:grid-cols-2"}`}>
            {occasion.packages.map((pkg) => {
              const sum = pkg.items.reduce((n, i) => n + i.product.price * i.quantity, 0);
              const main = pkg.items.filter((i) => i.product.category !== "extra");
              const extras = pkg.items.filter((i) => i.product.category === "extra");
              return (
                <article key={pkg.id} id={pkg.slug} className="flex scroll-mt-32 flex-col rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
                  <div className="relative grid aspect-[4/3] place-items-center rounded-2xl" style={{ background: occasion.tone }}>
                    {main[0] && (
                      <FlowerArt
                        art={main[0].product.art}
                        seed={main[0].product.slug}
                        image={main[0].product.image}
                        className={main[0].product.image ? "absolute inset-0 size-full rounded-2xl" : "h-[92%]"}
                        title={main[0].product.name}
                      />
                    )}
                    <div className="absolute bottom-2 right-2 flex -space-x-3">
                      {[...main.slice(1), ...extras].map((i) => (
                        <span key={i.id} className="size-14 rounded-full bg-white p-1 ring-2 ring-white" title={i.product.name}>
                          <FlowerArt art={i.product.art} seed={i.product.slug} image={i.product.image} className="size-full rounded-full" />
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="mt-4 text-sm font-semibold text-protea">{pkg.tier}</p>
                  <h3 className="mt-0.5 text-2xl">{pkg.name}</h3>
                  <p className="mt-1 text-sm text-muted">{pkg.blurb}</p>
                  <ul className="mt-4 space-y-1.5 text-sm">
                    {pkg.items.map((i) => (
                      <li key={i.id} className="flex items-center gap-2">
                        <Icon name="check" className="size-4 shrink-0 text-leaf" strokeWidth={2.5} />
                        <Link href={`/shop/${i.product.slug}`} className="hover:underline">{i.product.name}</Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex items-end justify-between gap-3 pt-6">
                    <div>
                      <p className="text-2xl font-semibold">{rand(pkg.price)}</p>
                      {sum > pkg.price && <p className="text-sm text-muted">You save {rand(sum - pkg.price)}</p>}
                    </div>
                    <OrderingOff compact />
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-14 grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <h2 className="text-[1.75rem]">Stuck for words?</h2>
            <p className="mt-2 text-muted">Borrow one of these for your card, or write your own at checkout.</p>
          </div>
          <ul className="grid gap-3">
            {messages.map((m) => (
              <li key={m} className="gift-tag hand px-5 py-4 text-[1.2rem] leading-snug">{m}</li>
            ))}
          </ul>
        </section>

        <section className="mt-14 rounded-[var(--radius-card)] bg-ink p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="max-w-xl">
              <h2 className="text-[1.6rem]">Let them choose their own</h2>
              <p className="mt-2 text-white/80">
                Send a {occasion.name.toLowerCase()} link. They pick from flowers within your budget, never see a price, and you pay once they&rsquo;ve chosen.
              </p>
            </div>
            <Link href="/let-them-choose" className="btn bg-white text-ink hover:bg-pollen-tint">
              <Icon name="link" className="size-5" />
              How it works
            </Link>
          </div>
        </section>

        {ordered.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-6 text-[1.75rem]">Or send a single gift</h2>
            <ProductGrid products={ordered} columns="wide" />
          </section>
        )}
      </div>
    </>
  );
}
