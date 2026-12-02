import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlowerArt } from "@/components/FlowerArt";
import { Icon } from "@/components/Icon";
import { PaymentPending } from "@/components/PaymentPending";
import { getCurrentUser } from "@/lib/auth";
import { ADDRESS_TYPES } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { WINDOWS, getCity, getOption } from "@/lib/delivery";
import { prettyDate, rand } from "@/lib/format";

export const metadata: Metadata = { title: "Your order" };

const STEPS = [
  { id: "paid", label: "Order placed" },
  { id: "preparing", label: "Being arranged" },
  { id: "out_for_delivery", label: "Out for delivery" },
  { id: "delivered", label: "Delivered" },
];

export default async function OrderPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  const order = await prisma.order.findUnique({
    where: { reference },
    include: {
      items: { include: { product: true, package: { include: { items: { include: { product: true } } } } } },
    },
  });
  if (!order) notFound();
  // Orders placed by members are only visible to that member.
  if (order.userId) {
    const user = await getCurrentUser();
    if (user?.id !== order.userId) notFound();
  }

  const option = getOption(order.deliveryOption);
  const stepIndex = Math.max(0, STEPS.findIndex((s) => s.id === order.status));
  const isCollect = order.deliveryOption === "collect";
  // Back from PayFast, but its payment notification hasn't reached us yet.
  const awaitingPayment = order.status === "pending";

  return (
    <div className="container-page max-w-4xl pt-10">
      {awaitingPayment ? (
        <PaymentPending reference={order.reference} />
      ) : (
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-sage">
          <Icon name="check" className="size-7 text-leaf" strokeWidth={2.5} />
        </span>
        <h1 className="mt-4 text-[2.2rem] sm:text-[2.8rem]">Thank you, {order.senderName.split(" ")[0]}</h1>
        <p className="mt-2 text-muted">
          Order {order.reference} is confirmed. {isCollect ? "We'll let you know when it's ready to collect." : `${order.recipientName} gets their flowers on ${prettyDate(order.deliveryDate)}.`}
        </p>
      </div>
      )}

      {!awaitingPayment && (
      <ol className="mt-10 grid grid-cols-4 gap-2" aria-label="Order progress">
        {STEPS.map((s, i) => (
          <li key={s.id} className="text-center">
            <span className={`mx-auto block h-1.5 rounded-full ${i <= stepIndex ? "bg-protea" : "bg-line"}`} />
            <span className={`mt-2 block text-xs sm:text-sm ${i <= stepIndex ? "font-semibold" : "text-muted"}`} aria-current={i === stepIndex ? "step" : undefined}>
              {s.label}
            </span>
          </li>
        ))}
      </ol>
      )}

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
          <h2 className="font-sans text-lg font-bold">{isCollect ? "Collection" : "Delivery"}</h2>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-muted">Option</dt>
              <dd className="font-medium">
                {option?.name}, {prettyDate(order.deliveryDate, true)}
                {order.deliveryWindow && ` (${WINDOWS[order.deliveryWindow as keyof typeof WINDOWS]?.toLowerCase()})`}
              </dd>
            </div>
            <div>
              <dt className="text-muted">For</dt>
              <dd className="font-medium">{order.recipientName}</dd>
            </div>
            {!isCollect && (
              <div>
                <dt className="text-muted">Address</dt>
                <dd className="font-medium">
                  {order.addressLine}, {order.suburb}, {getCity(order.city)?.name}
                  {order.postalCode ? `, ${order.postalCode}` : ""}
                  {order.addressType && order.addressType !== "home" && (
                    <span className="block font-normal text-muted">{ADDRESS_TYPES[order.addressType as keyof typeof ADDRESS_TYPES]}</span>
                  )}
                </dd>
              </div>
            )}
          </dl>
          {order.cardMessage && (
            <div className="gift-tag mt-5 p-4">
              <p className="hand text-lg leading-snug">{order.cardMessage}</p>
              <p className="hand mt-2 text-right">{order.anonymous ? "Someone who cares" : order.cardSignOff ? `${order.cardSignOff}` : ""}</p>
            </div>
          )}
        </section>

        <section className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
          <h2 className="font-sans text-lg font-bold">What&rsquo;s coming</h2>
          <ul className="mt-3 space-y-3">
            {order.items.map((i) => {
              const art = i.product ?? i.package?.items.find((pi) => pi.product.category !== "extra")?.product;
              return (
                <li key={i.id} className="flex items-center gap-3 text-sm">
                  <span className="size-12 shrink-0 overflow-hidden rounded-lg bg-mist">
                    {art && <FlowerArt art={art.art} seed={art.slug} image={art.image} className="size-full p-0.5" />}
                  </span>
                  <span className="flex-1">{i.quantity > 1 && `${i.quantity} × `}{i.name}</span>
                  <span className="font-medium">{rand(i.unitPrice * i.quantity)}</span>
                </li>
              );
            })}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{rand(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between text-leaf"><dt>Member discount</dt><dd>&minus;{rand(order.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Delivery</dt><dd>{order.deliveryFee ? rand(order.deliveryFee) : "Free"}</dd></div>
            <div className="flex justify-between pt-1 text-base font-semibold"><dt>{awaitingPayment ? "Total" : "Total paid"}</dt><dd>{rand(order.total)}</dd></div>
          </dl>
        </section>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {order.userId ? (
          <Link href="/account" className="btn btn-ink">Go to your account</Link>
        ) : (
          <Link href="/register" className="btn btn-ink">Create an account for next time</Link>
        )}
        <Link href="/" className="btn btn-ghost">Back to the shop</Link>
      </div>
    </div>
  );
}
