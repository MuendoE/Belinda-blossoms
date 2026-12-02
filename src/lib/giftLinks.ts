// Rules for "Let them choose" gift links, shared by the server actions and pages.
import { GIFT_LINK_GROUPS, type GiftLinkGroup } from "./catalog";

export const BUDGETS = [
  { value: "500", amount: 500, label: "Up to R500", note: "A lovely bunch" },
  { value: "800", amount: 800, label: "Up to R800", note: "Most popular" },
  { value: "1200", amount: 1200, label: "Up to R1 200", note: "Something special" },
  { value: "2000", amount: 2000, label: "Up to R2 000", note: "Spoil them" },
  { value: "none", amount: null, label: "No limit", note: "Anything they like" },
] as const;

/**
 * The recipient never sees prices. Instead their budget is shown as ten
 * "petals", and each item costs a whole number of petals (rounded up), so if
 * the petals fit, the real prices are guaranteed to fit the budget too.
 */
export const PETALS = 10;
export const MAX_EXTRAS = 2;

export function petalsFor(price: number, budget: number | null): number | null {
  if (!budget) return null;
  return Math.max(1, Math.ceil((price / budget) * PETALS));
}

export function categoriesFor(groups: string[]): string[] {
  return groups.flatMap((g) => (g in GIFT_LINK_GROUPS ? [...GIFT_LINK_GROUPS[g as GiftLinkGroup].categories] : []));
}

export type LinkState = "open" | "chosen" | "ordered" | "cancelled" | "expired";

export function linkState(link: { status: string; expiresAt: Date }, now = new Date()): LinkState {
  if (link.status === "ordered") return "ordered";
  if (link.status === "cancelled") return "cancelled";
  if (link.status === "chosen") return "chosen";
  if (link.expiresAt < now) return "expired";
  return "open";
}

export const STATUS_LABELS: Record<LinkState, string> = {
  open: "Waiting for their choice",
  chosen: "Ready for you to pay",
  ordered: "Paid and sent",
  cancelled: "Cancelled",
  expired: "Expired",
};
