import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { saNow } from "@/lib/delivery";
import { prettyDate } from "@/lib/format";
import { PrintButton } from "../_components/Buttons";
import { Docket, PrintStyles } from "../_components/Docket";
import { ORDER_FLOW, SLOTS, orderInclude, slotFor } from "../_lib/orders";

export const metadata: Metadata = { title: "Dockets" };

type Search = Record<string, string | string[] | undefined>;

/** Every card and docket for one day, one A4 sheet each, in board order. */
export default async function DocketsPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin("/admin/dockets");
  const raw = (await searchParams).date;
  const requested = Array.isArray(raw) ? raw[0] : raw;
  const date = requested && /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : saNow().date;

  const orders = await prisma.order.findMany({
    where: { deliveryDate: date, status: { in: ORDER_FLOW.filter((s) => s !== "delivered") } },
    include: orderInclude,
    orderBy: { createdAt: "asc" },
  });
  const slotIndex = (o: (typeof orders)[number]) => SLOTS.findIndex((s) => s.id === slotFor(o));
  orders.sort((a, b) => slotIndex(a) - slotIndex(b));

  return (
    <div>
      <PrintStyles />
      <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
        <Link href="/admin" className="btn btn-ghost">Back to orders</Link>
        {orders.length > 0 && <PrintButton label={`Print ${orders.length} docket${orders.length === 1 ? "" : "s"}`} />}
        <p className="text-sm text-muted">
          {prettyDate(date, true)}: orders not yet delivered, one A4 sheet each.
        </p>
      </div>
      {orders.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-muted print:hidden">Nothing left to print for {prettyDate(date)}.</p>
      ) : (
        <div className="space-y-8">
          {orders.map((o) => (
            <Docket key={o.id} order={o} />
          ))}
        </div>
      )}
    </div>
  );
}
