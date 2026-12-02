import type { Metadata } from "next";
import Link from "next/link";
import { reorder } from "@/app/actions/account";
import { FlowerArt } from "@/components/FlowerArt";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getOption } from "@/lib/delivery";
import { prettyDate, rand } from "@/lib/format";

export const metadata: Metadata = { title: "Your orders" };

const STATUS: Record<string, string> = {
  paid: "Order placed",
  preparing: "Being arranged",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
};

export default async function OrdersPage() {
  const user = await requireUser("/account/orders");
  const orders = await prisma.order.findMany({
    where: { userId: user.id, status: { not: "pending" } },
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: true, package: { include: { items: { include: { product: true } } } } } } },
  });

  if (!orders.length) {
    return (
      <div className="rounded-[var(--radius-card)] bg-white p-8 text-center">
        <p className="font-semibold">No orders yet.</p>
        <p className="mt-1 text-muted">Your orders will appear here, ready to send again.</p>
        <Link href="/occasions" className="btn btn-primary mt-5">Find something to send</Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {orders.map((o) => {
        const first = o.items[0];
        const art = first?.product ?? first?.package?.items.find((i) => i.product.category !== "extra")?.product;
        return (
          <li key={o.id} className="flex flex-col gap-4 rounded-2xl bg-white p-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-mist">
                {art && <FlowerArt art={art.art} seed={art.slug} image={art.image} className="size-full p-1" />}
              </div>
              <div className="min-w-0">
                <p className="font-semibold">To {o.recipientName}, {prettyDate(o.deliveryDate, true)}</p>
                <p className="truncate text-sm text-muted">{o.items.map((i) => i.name).join(", ")}</p>
                <p className="text-sm text-muted">
                  {o.reference}. {getOption(o.deliveryOption)?.name}. {STATUS[o.status] ?? o.status}.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:shrink-0">
              <span className="mr-auto font-semibold sm:mr-2">{rand(o.total)}</span>
              <Link href={`/orders/${o.reference}`} className="btn btn-ghost min-h-10 py-2 text-sm">Details</Link>
              <form action={reorder}>
                <input type="hidden" name="id" value={o.id} />
                <button type="submit" className="btn btn-ink min-h-10 py-2 text-sm">Send again</button>
              </form>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
