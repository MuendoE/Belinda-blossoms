// What happens once a payment provider confirms an order has been paid.
// Called from the PayFast ITN handler; safe to call more than once per order.

import { prisma } from "./db";
import { getCity, getOption } from "./delivery";
import { prettyDate, rand } from "./format";
import { notify, sendEmail } from "./notify";

/** Orders that count as placed: everything except checkouts still waiting for payment. */
export const PLACED = { status: { not: "pending" } } as const;

export type MarkPaidResult =
  | { outcome: "paid"; reference: string }
  | { outcome: "already_paid"; reference: string }
  | { outcome: "not_pending"; reference: string; status: string };

/**
 * Moves a pending order to paid, then does what used to happen at checkout:
 * marks its gift link ordered, creates the "remind me next year" reminder, and
 * sends the confirmation. Idempotent: a repeat ITN changes nothing and sends nothing.
 */
export async function markOrderPaid(orderId: string, payment: { provider: string; reference: string }): Promise<MarkPaidResult> {
  const order = await prisma.$transaction(async (tx) => {
    // The status guard makes this the single winner if two notifications race.
    const { count } = await tx.order.updateMany({
      where: { id: orderId, status: "pending" },
      data: { status: "paid", paidAt: new Date(), paymentProvider: payment.provider, paymentReference: payment.reference },
    });
    if (count === 0) return null;

    const paid = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });

    if (paid.giftLinkId) {
      await tx.giftLink.update({ where: { id: paid.giftLinkId }, data: { status: "ordered" } });
    }

    if (paid.userId && paid.remindNextYear) {
      const occasionName = paid.occasionSlug
        ? (await tx.occasion.findUnique({ where: { slug: paid.occasionSlug }, select: { name: true } }))?.name
        : undefined;
      const first = paid.recipientName.split(" ")[0];
      await tx.reminder.create({
        data: {
          userId: paid.userId,
          recipientId: paid.recipientId,
          label: occasionName ? `${occasionName} for ${first}` : `${first}'s flowers`,
          monthDay: paid.deliveryDate.slice(5),
          occasionSlug: paid.occasionSlug,
        },
      });
    }
    return paid;
  });

  if (!order) {
    const current = await prisma.order.findUniqueOrThrow({ where: { id: orderId }, select: { reference: true, status: true, paymentReference: true } });
    if (current.paymentReference === payment.reference) return { outcome: "already_paid", reference: current.reference };
    return { outcome: "not_pending", reference: current.reference, status: current.status };
  }

  const option = getOption(order.deliveryOption);
  const city = getCity(order.city)?.name ?? order.city;
  if (order.userId) {
    await notify(order.userId, {
      title: `Order ${order.reference} confirmed`,
      body: `${option?.name ?? "Delivery"} to ${order.recipientName} in ${city}, ${prettyDate(order.deliveryDate)}.`,
      href: `/orders/${order.reference}`,
    });
  }
  await sendEmail(
    order.senderEmail,
    `Your Belinda Blossoms order ${order.reference}`,
    `Thank you, ${order.senderName}.\n\n${order.items.map((i) => `${i.quantity} × ${i.name}`).join("\n")}\n\nDelivery: ${option?.name ?? order.deliveryOption}, ${prettyDate(order.deliveryDate)}, ${city}\nTotal paid: ${rand(order.total)}`,
  );

  return { outcome: "paid", reference: order.reference };
}
