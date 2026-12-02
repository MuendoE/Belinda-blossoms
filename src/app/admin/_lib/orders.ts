// Order workflow for the studio: statuses, labels, board slots and the
// messages a sender receives as their order moves along.
import type { Prisma } from "@prisma/client";
import { WINDOWS, getCity } from "@/lib/delivery";
import { firstName, prettyDate } from "@/lib/format";

/** Statuses staff move an order through, in order. Anything else (e.g. awaiting payment) stays off the board. */
export const ORDER_FLOW = ["paid", "preparing", "out_for_delivery", "delivered"] as const;
export type FlowStatus = (typeof ORDER_FLOW)[number];

export function isFlowStatus(s: string): s is FlowStatus {
  return (ORDER_FLOW as readonly string[]).includes(s);
}

export function nextStatus(s: string): FlowStatus | null {
  const i = ORDER_FLOW.indexOf(s as FlowStatus);
  return i >= 0 && i < ORDER_FLOW.length - 1 ? ORDER_FLOW[i + 1] : null;
}

export function previousStatus(s: string): FlowStatus | null {
  const i = ORDER_FLOW.indexOf(s as FlowStatus);
  return i > 0 ? ORDER_FLOW[i - 1] : null;
}

/** What staff see on the badge. Collections read differently from deliveries. */
export function statusLabel(s: FlowStatus, isCollect: boolean): string {
  switch (s) {
    case "paid":
      return "To arrange";
    case "preparing":
      return "Being arranged";
    case "out_for_delivery":
      return isCollect ? "Ready to collect" : "Out for delivery";
    case "delivered":
      return isCollect ? "Collected" : "Delivered";
  }
}

/** The button that moves an order to its next status. */
export function advanceLabel(s: FlowStatus, isCollect: boolean): string | null {
  switch (s) {
    case "paid":
      return "Start arranging";
    case "preparing":
      return isCollect ? "Ready for collection" : "Send out for delivery";
    case "out_for_delivery":
      return isCollect ? "Mark collected" : "Mark delivered";
    case "delivered":
      return null;
  }
}

export const STATUS_BADGE: Record<FlowStatus, string> = {
  paid: "bg-pollen-tint text-ink",
  preparing: "bg-protea-tint text-protea-deep",
  out_for_delivery: "bg-sage text-leaf",
  delivered: "bg-ink text-white",
};

/** Board groups within a day, roughly in the order the studio works through them. */
export const SLOTS = [
  { id: "timed-morning", label: "Timed window, morning", time: "8am to 12pm" },
  { id: "same-day", label: "Same day", time: "9am to 6pm" },
  { id: "standard", label: "Next day and chosen date", time: "9am to 5pm" },
  { id: "timed-afternoon", label: "Timed window, afternoon", time: "12pm to 5pm" },
  { id: "collect", label: "Studio collection", time: "Rosebank, until 6pm" },
  { id: "midnight", label: "Midnight surprise", time: "11pm to midnight" },
] as const;

export type SlotId = (typeof SLOTS)[number]["id"];

export function slotFor(order: { deliveryOption: string; deliveryWindow: string | null }): SlotId {
  switch (order.deliveryOption) {
    case "same-day":
      return "same-day";
    case "timed":
      return order.deliveryWindow === "afternoon" ? "timed-afternoon" : "timed-morning";
    case "midnight":
      return "midnight";
    case "collect":
      return "collect";
    default:
      return "standard";
  }
}

/** Everything the board and dockets need about an order. */
export const orderInclude = {
  items: {
    include: {
      product: { select: { slug: true, name: true, art: true, image: true, category: true } },
      package: {
        select: {
          name: true,
          items: { select: { quantity: true, product: { select: { slug: true, name: true, art: true, image: true, category: true } } } },
        },
      },
    },
  },
} satisfies Prisma.OrderInclude;

export type BoardOrder = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

export function windowText(order: { deliveryOption: string; deliveryWindow: string | null }): string {
  const slot = SLOTS.find((s) => s.id === slotFor(order));
  if (order.deliveryOption === "timed" && order.deliveryWindow) {
    return WINDOWS[order.deliveryWindow as keyof typeof WINDOWS] ?? slot?.time ?? "";
  }
  return slot?.time ?? "";
}

export function cityName(id: string): string {
  return getCity(id)?.name ?? id;
}

const ARRIVES: Record<SlotId, string> = {
  "timed-morning": "before 12pm",
  "same-day": "by 6pm today",
  standard: "by 5pm today",
  "timed-afternoon": "between 12pm and 5pm",
  collect: "at the studio",
  midnight: "between 11pm and midnight",
};

/** The note a sender gets when their order reaches a new status. */
export function senderUpdate(
  order: { reference: string; recipientName: string; deliveryOption: string; deliveryDate: string; deliveryWindow: string | null },
  to: FlowStatus,
): { title: string; body: string } | null {
  const who = firstName(order.recipientName);
  const isCollect = order.deliveryOption === "collect";
  switch (to) {
    case "preparing":
      return {
        title: `We're arranging ${who}'s flowers`,
        body: `Order ${order.reference} is with our florists now, for ${isCollect ? "collection" : "delivery"} on ${prettyDate(order.deliveryDate)}.`,
      };
    case "out_for_delivery":
      return isCollect
        ? { title: `Ready to collect`, body: `Order ${order.reference} is ready at our Rosebank studio. We're open until 6pm.` }
        : { title: `On the way to ${who}`, body: `Order ${order.reference} has left the studio and arrives ${ARRIVES[slotFor(order)]}.` };
    case "delivered":
      return isCollect
        ? { title: `Collected`, body: `${who} collected order ${order.reference}. Thank you for sending flowers with us.` }
        : { title: `Delivered to ${who}`, body: `Order ${order.reference} was delivered. Thank you for sending flowers with us.` };
    default:
      return null;
  }
}
