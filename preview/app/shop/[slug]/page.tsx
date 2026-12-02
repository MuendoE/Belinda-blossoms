// Preview product page: the shop's product page with "Add to cart" replaced by a notice.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlowerArt } from "@/components/FlowerArt";
import { loadProduct, ProductView } from "@/components/ProductView";
import { prisma } from "@/lib/db";
import { rand } from "@/lib/format";
import { OrderingOff } from "../../../components/Notices";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  const products = await prisma.product.findMany({ where: { active: true }, select: { slug: true } });
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = await prisma.product.findUnique({ where: { slug }, select: { name: true, shortDescription: true } });
  return p ? { title: p.name, description: p.shortDescription } : {};
}

export default async function PreviewProductPage({ params }: Params) {
  const { slug } = await params;
  const data = await loadProduct(slug);
  if (!data) notFound();

  return (
    <ProductView
      data={data}
      delivery={data.product.sameDay ? "Same-day delivery in our metro areas when ordered by 2pm." : "Next-day delivery in our metro areas, or choose a date."}
      choose={{ href: "/let-them-choose", text: "In the full shop you can send a link and let them choose from bouquets like this, without seeing prices." }}
      buy={
        <>
          {data.extras.length > 0 && (
            <div className="mt-10">
              <h2 className="text-[1.0625rem] font-semibold tracking-[-0.015em]">Little extras you can add</h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {data.extras.map((e) => (
                  <li key={e.slug}>
                    <Link
                      href={`/shop/${e.slug}`}
                      transitionTypes={["push"]}
                      className="press flex items-center gap-2.5 rounded-2xl bg-white p-2 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.07)] hover:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.2)]"
                    >
                      <span className="size-11 shrink-0 overflow-hidden rounded-xl bg-mist">
                        <FlowerArt art={e.art} seed={e.slug} image={e.image} className="size-full p-0.5" />
                      </span>
                      <span className="min-w-0 text-[0.875rem] leading-tight">
                        <span className="block truncate font-medium">{e.name}</span>
                        <span className="text-muted">+{rand(e.price)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <OrderingOff />
        </>
      }
    />
  );
}
