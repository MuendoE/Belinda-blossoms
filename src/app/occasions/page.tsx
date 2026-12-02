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
    <div className="container-page pt-8">
      <h1 className="text-[2.3rem] sm:text-[3rem]">Gifts for every feeling</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Start with what you want to say. Each occasion has curated packages, priced below the cost of the items on their own, with a handwritten card and message ideas if you&rsquo;re stuck for words.
      </p>

      <nav aria-label="Feelings" className="scroll-row -mx-4 mt-6 px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {(Object.keys(FEELINGS) as FeelingId[]).map((id) => (
          <a key={id} href={`#${id}`} className="chip">{FEELINGS[id].label}</a>
        ))}
      </nav>

      {(Object.keys(FEELINGS) as FeelingId[]).map((id) => {
        const list = occasions.filter((o) => o.feeling === id);
        return (
          <section key={id} id={id} className="mt-12 scroll-mt-32">
            <h2 className="text-[1.75rem] sm:text-[2.1rem]">{FEELINGS[id].label}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((o) => {
                const main = o.packages[0]?.items.find((i) => i.product.category !== "extra")?.product;
                const from = Math.min(...o.packages.map((p) => p.price));
                return (
                  <Link key={o.slug} href={`/occasions/${o.slug}`} className="group flex items-center gap-4 rounded-[var(--radius-card)] p-4 transition-shadow hover:shadow-[0_0_0_2px_var(--color-ink)]" style={{ background: o.tone }}>
                    <div className="size-24 shrink-0 rounded-2xl bg-white/60">
                      {main && <FlowerArt art={main.art} seed={main.slug} image={main.image} className="size-full p-1.5" />}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-sans text-lg font-bold leading-tight group-hover:underline group-hover:underline-offset-2">{o.name}</h3>
                      <p className="mt-1 text-sm leading-snug text-ink/75">{o.tagline}</p>
                      <p className="mt-2 text-sm font-semibold">From {rand(from)}</p>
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
