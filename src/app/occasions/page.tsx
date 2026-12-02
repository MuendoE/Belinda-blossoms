import type { Metadata } from "next";
import Link from "next/link";
import { FlowerArt } from "@/components/FlowerArt";
import { FEELINGS, type FeelingId } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { rand } from "@/lib/format";

export const metadata: Metadata = { title: "Gifts for every occasion and feeling" };

export default async function OccasionsPage() {
  const occasions = await prisma.occasion.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      packages: {
        orderBy: { sortOrder: "asc" },
        include: { items: { include: { product: { select: { slug: true, art: true, image: true, category: true } } } } },
      },
    },
  });

  return (
    <div className="container-page pt-10 sm:pt-16">
      <h1 className="text-[2.75rem] sm:text-[4rem]">Gifts for every feeling</h1>
      <p className="mt-4 max-w-2xl text-[1.1875rem] leading-relaxed text-ink-soft">
        Start with what you want to say. Each occasion has curated packages, priced below the cost of the items on their own, with a handwritten card and message ideas if you&rsquo;re stuck for words.
      </p>

      <nav aria-label="Feelings" className="scroll-row -mx-4 mt-8 px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {(Object.keys(FEELINGS) as FeelingId[]).map((id) => (
          <a key={id} href={`#${id}`} className="chip">{FEELINGS[id].label}</a>
        ))}
      </nav>

      {(Object.keys(FEELINGS) as FeelingId[]).map((id) => {
        const list = occasions.filter((o) => o.feeling === id);
        return (
          <section key={id} id={id} className="mt-16 scroll-mt-24">
            <h2 className="text-[1.875rem] sm:text-[2.25rem]">{FEELINGS[id].label}</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((o) => {
                const main = o.packages[0]?.items.find((i) => i.product.category !== "extra")?.product;
                const from = Math.min(...o.packages.map((p) => p.price));
                return (
                  <Link key={o.slug} href={`/occasions/${o.slug}`} transitionTypes={["push"]} className="press surface group flex items-center gap-4 p-3 pr-5">
                    <div className="size-24 shrink-0 overflow-hidden rounded-[0.875rem] bg-mist">
                      {main && <FlowerArt art={main.art} seed={main.slug} image={main.image} className="size-full p-1.5 transition-transform duration-700 ease-[var(--ease-ios)] group-hover:scale-105" />}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-sans text-[1.0625rem] font-semibold leading-tight tracking-[-0.02em]">{o.name}</h3>
                      <p className="mt-1 text-[0.875rem] leading-snug text-muted">{o.tagline}</p>
                      <p className="mt-2 text-[0.875rem] text-ink-soft">From {rand(from)}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
