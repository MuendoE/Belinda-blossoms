import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Icon } from "@/components/Icon";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { addDays, saNow } from "@/lib/delivery";
import { prettyDate } from "@/lib/format";
import { OrderCard } from "./_components/OrderCard";
import { ORDER_FLOW, SLOTS, orderInclude, slotFor, statusLabel, type BoardOrder } from "./_lib/orders";

export const metadata: Metadata = { title: "Orders" };

type Search = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function dayHeading(date: string, today: string) {
  if (date === today) return `Today, ${prettyDate(date)}`;
  if (date === addDays(today, 1)) return `Tomorrow, ${prettyDate(date)}`;
  return prettyDate(date);
}

function OrderGrid({ orders, today, showDate }: { orders: BoardOrder[]; today: string; showDate?: boolean }) {
  return (
    <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {orders.map((o) => (
        <OrderCard key={o.id} order={o} today={today} showDate={showDate} />
      ))}
    </div>
  );
}

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const sp = await searchParams;
  const view = one(sp.view) === "all" ? "all" : "todo";
  const q = one(sp.q)?.trim().slice(0, 60) ?? "";
  const today = saNow().date;

  // Search: any order, any date, by reference or name.
  if (q) {
    const where: Prisma.OrderWhereInput = {
      OR: [{ reference: { contains: q.toUpperCase() } }, { recipientName: { contains: q } }, { senderName: { contains: q } }],
    };
    const results = await prisma.order.findMany({ where, include: orderInclude, orderBy: { deliveryDate: "desc" }, take: 30 });
    return (
      <div>
        <SearchBar q={q} />
        <h2 className="mt-6 font-sans text-xl font-bold">
          {results.length === 0 ? `No orders match “${q}”` : `${results.length}${results.length === 30 ? "+" : ""} order${results.length === 1 ? "" : "s"} matching “${q}”`}
        </h2>
        <Link href="/admin" className="mt-1 inline-block text-sm font-semibold text-leaf underline underline-offset-2">Back to the board</Link>
        <OrderGrid orders={results} today={today} showDate />
      </div>
    );
  }

  const orders = await prisma.order.findMany({
    where: {
      status: { in: [...ORDER_FLOW] },
      OR: [{ deliveryDate: { gte: today } }, { deliveryDate: { lt: today }, status: { not: "delivered" } }],
    },
    include: orderInclude,
    orderBy: [{ deliveryDate: "asc" }, { createdAt: "asc" }],
  });

  const overdue = orders.filter((o) => o.deliveryDate < today);
  const current = orders.filter((o) => o.deliveryDate >= today);
  const todays = current.filter((o) => o.deliveryDate === today);
  const visible = view === "all" ? current : current.filter((o) => o.status !== "delivered");

  const byDate = new Map<string, BoardOrder[]>();
  for (const o of visible) byDate.set(o.deliveryDate, [...(byDate.get(o.deliveryDate) ?? []), o]);
  // Today always shows, even when it's quiet.
  if (!byDate.has(today)) byDate.set(today, []);
  const dates = [...byDate.keys()].sort();

  return (
    <div>
      <section aria-labelledby="today-heading">
        <h2 id="today-heading" className="sr-only">Today at a glance</h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ORDER_FLOW.map((s) => (
            <div key={s} className="rounded-2xl bg-white p-4">
              <dt className="text-sm font-semibold text-muted">{statusLabel(s, false)}</dt>
              <dd className="mt-1 font-display text-3xl">{todays.filter((o) => o.status === s).length}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex gap-2" role="group" aria-label="Show">
          <Link href="/admin" className="chip" aria-current={view === "todo" ? "true" : undefined}>Still to do</Link>
          <Link href="/admin?view=all" className="chip" aria-current={view === "all" ? "true" : undefined}>Include finished</Link>
        </div>
        <div className="ml-auto w-full sm:w-auto">
          <SearchBar q="" />
        </div>
      </div>

      {overdue.length > 0 && (
        <section className="mt-8" aria-labelledby="overdue-heading">
          <h2 id="overdue-heading" className="font-sans text-xl font-bold text-protea-deep">
            Needs attention: {overdue.length} past order{overdue.length === 1 ? "" : "s"} not marked {overdue.length === 1 ? "as " : ""}delivered
          </h2>
          <OrderGrid orders={overdue} today={today} showDate />
        </section>
      )}

      {dates.map((date) => {
        const dayOrders = byDate.get(date) ?? [];
        const printable = dayOrders.filter((o) => o.status !== "delivered").length;
        return (
          <section key={date} className="mt-10" aria-labelledby={`d-${date}`}>
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-2">
              <h2 id={`d-${date}`} className="text-[1.7rem]">{dayHeading(date, today)}</h2>
              {printable > 0 && (
                <Link href={`/admin/dockets?date=${date}`} className="btn btn-ghost min-h-10 py-2 text-sm">
                  Print {printable === 1 ? "docket" : `all ${printable} dockets`}
                </Link>
              )}
            </div>
            {dayOrders.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-white p-6 text-center text-muted">
                {date === today && todays.length > 0 ? "Everything for today is done. Lovely work." : "Nothing booked for today yet. New orders appear here as soon as they're paid."}
              </p>
            ) : (
              SLOTS.map((slot) => {
                const inSlot = dayOrders.filter((o) => slotFor(o) === slot.id);
                if (inSlot.length === 0) return null;
                return (
                  <div key={slot.id} className="mt-5">
                    <h3 className="flex flex-wrap items-baseline gap-x-2 font-sans text-base font-bold">
                      {slot.label}
                      <span className="text-sm font-medium text-muted">{slot.time} · {inSlot.length}</span>
                    </h3>
                    <OrderGrid orders={inSlot} today={today} />
                  </div>
                );
              })
            )}
          </section>
        );
      })}
    </div>
  );
}

function SearchBar({ q }: { q: string }) {
  return (
    <form action="/admin" role="search" className="relative">
      <label htmlFor="order-search" className="sr-only">Find an order by reference or name</label>
      <input id="order-search" name="q" type="search" defaultValue={q} placeholder="Find BB-… or a name" className="field rounded-full pl-10 sm:w-72" />
      <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
    </form>
  );
}
