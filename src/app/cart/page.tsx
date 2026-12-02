import type { Metadata } from "next";
import Link from "next/link";
import { addToCart, clearCart, removeLine, updateQuantity } from "@/app/actions/cart";
import { FlowerArt } from "@/components/FlowerArt";
import { Icon } from "@/components/Icon";
import { artTint, parseArt } from "@/lib/art";
import { resolveCart } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/delivery";
import { rand } from "@/lib/format";

export const metadata: Metadata = { title: "Your cart" };

export default async function CartPage({ searchParams }: { searchParams: Promise<{ added?: string }> }) {
  const { added } = await searchParams;
  const cart = await resolveCart();
  const giftLink = cart.giftLinkId
    ? await prisma.giftLink.findUnique({ where: { id: cart.giftLinkId }, select: { id: true, recipientName: true } })
    : null;
  const addedLine = added ? cart.lines.find((l) => l.slug === added) : undefined;

  if (cart.lines.length === 0) {
    return (
      <div className="container-page max-w-2xl pt-16 text-center">
        <h1 className="text-[2.3rem]">Your cart is empty</h1>
        <p className="mt-2 text-muted">Start with how you want them to feel, or let them choose for themselves.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/occasions" className="btn btn-primary">Browse occasions</Link>
          <Link href="/let-them-choose" className="btn btn-ghost">Let them choose</Link>
        </div>
      </div>
    );
  }

  const inCart = new Set(cart.lines.map((l) => l.slug));
  const extras = await prisma.product.findMany({
    where: { category: "extra", active: true, slug: { notIn: [...inCart] } },
    orderBy: { sortOrder: "asc" },
    take: 4,
  });
  const toFree = FREE_DELIVERY_THRESHOLD - cart.subtotal;

  return (
    <div className="container-page pt-8">
      <h1 className="text-[2.3rem] sm:text-[2.8rem]">Your cart</h1>

      {addedLine && (
        <p role="status" className="animate-rise mt-4 flex items-center gap-2 rounded-xl bg-sage px-4 py-3 text-sm font-medium">
          <Icon name="check" className="size-4 text-leaf" strokeWidth={2.5} />
          Added {addedLine.name} to your cart.
        </p>
      )}

      {giftLink && (
        <div className="gift-tag mt-4 flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="text-sm">
            <span className="font-semibold">These are {giftLink.recipientName}&rsquo;s picks</span> from your choice link. Their delivery details will be filled in at checkout.
          </p>
          <Link href={`/account/gift-links/${giftLink.id}`} className="text-sm font-semibold underline underline-offset-2">View their choice</Link>
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div>
          <ul className="divide-y divide-line rounded-[var(--radius-card)] bg-white px-4 sm:px-6">
            {cart.lines.map((line) => (
              <li key={line.key} className="flex gap-4 py-5">
                <Link href={line.href} className="size-20 shrink-0 overflow-hidden rounded-xl sm:size-24" style={{ background: artTint(parseArt(line.art)) }}>
                  <FlowerArt art={line.art} seed={line.artSeed} image={line.image} className="size-full p-1" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={line.href} className="font-semibold leading-snug hover:underline">{line.name}</Link>
                    <p className="shrink-0 font-semibold">{rand(line.lineTotal)}</p>
                  </div>
                  {line.includes.length > 0 && <p className="mt-1 text-sm text-muted">Includes {line.includes.join(", ")}</p>}
                  {line.qty > 1 && <p className="mt-1 text-sm text-muted">{rand(line.unitPrice)} each</p>}
                  <div className="mt-auto flex items-center gap-3 pt-3">
                    <div className="flex items-center rounded-full border border-line">
                      <form action={updateQuantity}>
                        <input type="hidden" name="key" value={line.key} />
                        <input type="hidden" name="delta" value="-1" />
                        <button type="submit" className="grid size-9 place-items-center rounded-full hover:bg-mist" aria-label={`Decrease quantity of ${line.name}`}>
                          <Icon name="minus" className="size-4" />
                        </button>
                      </form>
                      <span className="w-8 text-center text-sm font-semibold" aria-label={`Quantity ${line.qty}`}>{line.qty}</span>
                      <form action={updateQuantity}>
                        <input type="hidden" name="key" value={line.key} />
                        <input type="hidden" name="delta" value="1" />
                        <button type="submit" className="grid size-9 place-items-center rounded-full hover:bg-mist" aria-label={`Increase quantity of ${line.name}`}>
                          <Icon name="plus" className="size-4" />
                        </button>
                      </form>
                    </div>
                    <form action={removeLine}>
                      <input type="hidden" name="key" value={line.key} />
                      <button type="submit" className="text-sm text-muted underline underline-offset-2 hover:text-ink">Remove</button>
                    </form>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {extras.length > 0 && (
            <section className="mt-8">
              <h2 className="font-sans text-lg font-bold">Add a little extra</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {extras.map((e) => (
                  <form key={e.slug} action={addToCart} className="flex flex-col rounded-2xl bg-white p-3">
                    <input type="hidden" name="kind" value="product" />
                    <input type="hidden" name="slug" value={e.slug} />
                    <div className="aspect-square rounded-xl bg-mist">
                      <FlowerArt art={e.art} seed={e.slug} image={e.image} className="size-full p-2" />
                    </div>
                    <p className="mt-2 text-sm font-semibold leading-tight">{e.name}</p>
                    <p className="text-sm text-muted">{rand(e.price)}</p>
                    <button type="submit" className="btn btn-ghost mt-2 min-h-9 py-1.5 text-sm">Add</button>
                  </form>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6 lg:sticky lg:top-32">
          <h2 className="font-sans text-lg font-bold">Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{rand(cart.subtotal)}</dd></div>
            <div className="flex justify-between text-muted"><dt>Delivery</dt><dd>Chosen at checkout</dd></div>
          </dl>
          {toFree > 0 ? (
            <p className="mt-4 rounded-xl bg-pollen-tint px-3 py-2.5 text-sm">
              Add {rand(toFree)} more for free next-day or scheduled delivery.
            </p>
          ) : (
            <p className="mt-4 rounded-xl bg-sage px-3 py-2.5 text-sm">Next-day and scheduled delivery are free on this order.</p>
          )}
          <Link href="/checkout" className="btn btn-primary mt-5 w-full">Go to checkout</Link>
          <Link href="/shop" className="btn btn-ghost mt-2 w-full">Keep shopping</Link>
          <form action={clearCart} className="mt-3 text-center">
            <button type="submit" className="text-sm text-muted underline underline-offset-2 hover:text-ink">Empty cart</button>
          </form>
        </aside>
      </div>
    </div>
  );
}
