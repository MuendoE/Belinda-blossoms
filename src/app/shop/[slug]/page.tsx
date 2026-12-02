import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { addToCart } from "@/app/actions/cart";
import { FlowerArt } from "@/components/FlowerArt";
import { Icon } from "@/components/Icon";
import { loadProduct, ProductView, type ProductData } from "@/components/ProductView";
import { StickyBuyBar } from "@/components/StickyBuyBar";
import { prisma } from "@/lib/db";
import { SAME_DAY_CUTOFF_HOUR, saNow } from "@/lib/delivery";
import { rand } from "@/lib/format";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = await prisma.product.findUnique({ where: { slug }, select: { name: true, shortDescription: true } });
  return p ? { title: p.name, description: p.shortDescription } : {};
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const data = await loadProduct(slug);
  if (!data) notFound();

  const now = saNow();
  const sameDayOpen = now.weekday !== 0 && now.hour < SAME_DAY_CUTOFF_HOUR && data.product.sameDay;

  return (
    <>
      <ProductView
        data={data}
        buy={<BuyForm data={data} />}
        delivery={sameDayOpen ? "Order by 2pm for same-day delivery in our metro areas." : "Next-day delivery in our metro areas, or choose a date."}
        choose={{ href: `/let-them-choose?suggest=${data.product.slug}`, text: "Send a link and let them choose from bouquets like this, without seeing prices." }}
      />
      <StickyBuyBar name={data.product.name} price={rand(data.product.price)} formId="buy" watchId="buy-button" />
    </>
  );
}

function BuyForm({ data }: { data: ProductData }) {
  const { product, extras } = data;
  return (
    <form id="buy" action={addToCart} className="mt-10 space-y-8">
      <input type="hidden" name="kind" value="product" />
      <input type="hidden" name="slug" value={product.slug} />

      {extras.length > 0 && (
        <fieldset>
          <legend className="text-[1.0625rem] font-semibold tracking-[-0.015em]">Add a little extra</legend>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {extras.map((e) => (
              <label
                key={e.slug}
                className="press relative flex cursor-pointer items-center gap-2.5 rounded-2xl bg-white p-2 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.07)] transition-shadow duration-200 has-[:checked]:shadow-[inset_0_0_0_2px_var(--color-protea)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-protea"
              >
                <input type="checkbox" name="extras" value={e.slug} className="peer sr-only" />
                <span className="size-11 shrink-0 overflow-hidden rounded-xl bg-mist">
                  <FlowerArt art={e.art} seed={e.slug} image={e.image} className="size-full p-0.5" />
                </span>
                <span className="min-w-0 text-[0.875rem] leading-tight">
                  <span className="block truncate font-medium">{e.name}</span>
                  <span className="text-muted">+{rand(e.price)}</span>
                </span>
                <span className="absolute right-1.5 top-1.5 hidden size-[1.125rem] place-items-center rounded-full bg-protea text-white peer-checked:grid">
                  <Icon name="check" className="size-3" strokeWidth={3} />
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex items-end gap-3">
        <div>
          <label htmlFor="qty" className="label">Quantity</label>
          <select id="qty" name="qty" defaultValue="1" className="field w-24">
            {Array.from({ length: 10 }, (_, i) => (
              <option key={i + 1} value={i + 1}>{i + 1}</option>
            ))}
          </select>
        </div>
        <button id="buy-button" type="submit" className="btn btn-primary btn-lg flex-1 sm:max-w-xs">
          <Icon name="bag" className="size-5" />
          Add to cart
        </button>
      </div>
      <p className="text-[0.875rem] text-muted">Every order includes a free printed message card. You&rsquo;ll write it at checkout.</p>
    </form>
  );
}
