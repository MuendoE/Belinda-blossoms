// The personalisation engine. Everything here is derived from what a sender
// has actually done (orders, gift-link responses, saved dates) plus anything
// they've told us directly, so the profile sharpens with every order.
import { prisma } from "./db";
import { csv } from "./format";
import { currentSeason, isInSeason } from "./seasons";
import { daysBetween, saNow } from "./delivery";
import { STYLES } from "./catalog";

export const TIERS = [
  { id: "seedling", name: "Seedling", min: 0, discount: 0, freeDelivery: false, perks: ["Save recipients and important dates", "Personal picks after your first order"] },
  { id: "bud", name: "Bud", min: 1, discount: 0, freeDelivery: false, perks: ["Reminders a week before saved dates", "Picks tuned to your taste"] },
  { id: "bloom", name: "Bloom", min: 3, discount: 0.05, freeDelivery: false, perks: ["5% off every order", "Reminders and personal picks"] },
  { id: "full-bloom", name: "Full Bloom", min: 6, discount: 0.07, freeDelivery: true, perks: ["7% off every order", "Free delivery, except midnight surprises"] },
  { id: "evergreen", name: "Evergreen", min: 10, discount: 0.1, freeDelivery: true, perks: ["10% off every order", "Free delivery, except midnight surprises", "A bonus stem in every bouquet"] },
] as const;

export type Tier = (typeof TIERS)[number];

export function tierFor(orderCount: number) {
  let index = 0;
  TIERS.forEach((t, i) => {
    if (orderCount >= t.min) index = i;
  });
  const tier = TIERS[index];
  const next = TIERS[index + 1] ?? null;
  const progress = next ? (orderCount - tier.min) / (next.min - tier.min) : 1;
  return { tier, next, toNext: next ? next.min - orderCount : 0, progress };
}

type Scorable = {
  id: string;
  colours: string;
  flowers: string;
  style: string;
  category: string;
  seasons: string;
  bestseller: boolean;
};

export type Taste = {
  colours: [string, number][];
  flowers: [string, number][];
  styles: [string, number][];
  orderCount: number;
  totalSpent: number;
  topOccasion: string | null;
  recentProductIds: string[];
  stated: { colours: string[]; flowers: string[] };
};

function bump(map: Map<string, number>, keys: string[], weight: number) {
  for (const k of keys) map.set(k, (map.get(k) ?? 0) + weight);
}

function sorted(map: Map<string, number>): [string, number][] {
  return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
}

export async function getTaste(userId: string): Promise<Taste> {
  const [user, orders] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { favouriteColours: true, favouriteFlowers: true } }),
    prisma.order.findMany({
      where: { userId, status: { not: "pending" } },
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          include: {
            product: true,
            package: { include: { items: { include: { product: true } } } },
          },
        },
      },
    }),
  ]);

  const colours = new Map<string, number>();
  const flowers = new Map<string, number>();
  const styles = new Map<string, number>();
  const occasions = new Map<string, number>();
  const recent: string[] = [];

  orders.forEach((order, i) => {
    // Recent orders count more than old ones.
    const w = 1 / (1 + i * 0.35);
    if (order.occasionSlug) bump(occasions, [order.occasionSlug], 1);
    for (const item of order.items) {
      const products: Scorable[] = item.product
        ? [item.product]
        : (item.package?.items.map((pi) => pi.product) ?? []);
      for (const p of products) {
        if (p.category === "extra") continue;
        if (i < 2) recent.push(p.id);
        bump(colours, csv(p.colours), w);
        bump(flowers, csv(p.flowers), w);
        bump(styles, [p.style], w);
      }
    }
  });

  const stated = {
    colours: csv(user?.favouriteColours),
    flowers: csv(user?.favouriteFlowers),
  };
  bump(colours, stated.colours, 2);
  bump(flowers, stated.flowers, 2);

  return {
    colours: sorted(colours),
    flowers: sorted(flowers),
    styles: sorted(styles),
    orderCount: orders.length,
    totalSpent: orders.reduce((n, o) => n + o.total, 0),
    topOccasion: sorted(occasions)[0]?.[0] ?? null,
    recentProductIds: recent,
    stated,
  };
}

function plural(flower: string) {
  if (flower === "fynbos") return "fynbos";
  if (flower.endsWith("y")) return flower.slice(0, -1) + "ies";
  if (flower.endsWith("s")) return flower;
  return flower + "s";
}

export type ProductPick<T> = { product: T; score: number; reason: string };

/** Rank products against weighted colour, flower and style preferences. */
export function rankProducts<T extends Scorable>(
  products: T[],
  prefs: { colours: [string, number][]; flowers: [string, number][]; styles?: [string, number][] },
  opts: { exclude?: string[]; limit?: number } = {},
): ProductPick<T>[] {
  const season = currentSeason().id;
  const norm = (pairs: [string, number][]) => {
    const max = Math.max(1, ...pairs.map((p) => p[1]));
    return new Map(pairs.map(([k, v]) => [k, v / max]));
  };
  const cw = norm(prefs.colours);
  const fw = norm(prefs.flowers);
  const sw = norm(prefs.styles ?? []);
  const exclude = new Set(opts.exclude ?? []);

  const scored = products.map((product) => {
    let score = 0;
    let bestFlower: [string, number] | null = null;
    let bestColour: [string, number] | null = null;
    for (const f of csv(product.flowers)) {
      const v = fw.get(f) ?? 0;
      score += v * 1.4;
      if (v > 0 && (!bestFlower || v > bestFlower[1])) bestFlower = [f, v];
    }
    for (const c of csv(product.colours)) {
      const v = cw.get(c) ?? 0;
      score += v;
      if (v > 0 && (!bestColour || v > bestColour[1])) bestColour = [c, v];
    }
    const styleWeight = sw.get(product.style) ?? 0;
    score += styleWeight * 0.8;
    const inSeason = isInSeason(product.seasons, season);
    if (inSeason) score += 0.5;
    if (product.bestseller) score += 0.15;
    if (exclude.has(product.id)) score -= 1.5;

    let reason = "";
    if (bestFlower && bestFlower[1] >= 0.5) reason = `Because you love ${plural(bestFlower[0])}`;
    else if (bestColour) reason = `In the ${bestColour[0]} tones you choose most`;
    else if (styleWeight > 0.5) reason = `Matches your ${STYLES[product.style]?.toLowerCase() ?? product.style} style`;
    else if (inSeason) reason = `In season now`;
    else reason = "A favourite with our senders";
    if (inSeason && reason.startsWith("Because")) reason += ", and they're in season";

    return { product, score, reason };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, opts.limit ?? 8);
}

export async function recommendFor(userId: string, limit = 8) {
  const taste = await getTaste(userId);
  const hasSignal = taste.orderCount > 0 || taste.stated.colours.length > 0 || taste.stated.flowers.length > 0;
  if (!hasSignal) return { taste, picks: [] as ProductPick<Awaited<ReturnType<typeof mainProducts>>[number]>[] };
  const products = await mainProducts();
  const picks = rankProducts(products, taste, { exclude: taste.recentProductIds, limit });
  return { taste, picks };
}

export function mainProducts() {
  return prisma.product.findMany({
    where: { active: true, category: { in: ["bouquet", "arrangement", "plant", "hamper"] } },
    orderBy: { sortOrder: "asc" },
  });
}

/** Picks for a specific person, learned from what they chose on gift links. */
export async function recommendForRecipient(recipient: { likedColours: string; likedFlowers: string }, limit = 4) {
  const colours = csv(recipient.likedColours).map((c) => [c, 1] as [string, number]);
  const flowers = csv(recipient.likedFlowers).map((f) => [f, 1] as [string, number]);
  if (!colours.length && !flowers.length) return [];
  const products = await mainProducts();
  return rankProducts(products, { colours, flowers }, { limit });
}

export type Upcoming = {
  id: string;
  label: string;
  monthDay: string;
  date: string;
  daysAway: number;
  occasionSlug: string | null;
  recipientName: string | null;
  recipientId: string | null;
};

export function nextOccurrence(monthDay: string, today: string): string {
  const year = Number(today.slice(0, 4));
  const fix = (y: number) => {
    const isLeap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    return monthDay === "02-29" && !isLeap ? "02-28" : monthDay;
  };
  const thisYear = `${year}-${fix(year)}`;
  return thisYear >= today ? thisYear : `${year + 1}-${fix(year + 1)}`;
}

export async function upcomingDates(userId: string, withinDays = 45): Promise<Upcoming[]> {
  const reminders = await prisma.reminder.findMany({
    where: { userId },
    include: { recipient: { select: { id: true, name: true } } },
  });
  const today = saNow().date;
  return reminders
    .map((r) => {
      const date = nextOccurrence(r.monthDay, today);
      return {
        id: r.id,
        label: r.label,
        monthDay: r.monthDay,
        date,
        daysAway: daysBetween(today, date),
        occasionSlug: r.occasionSlug,
        recipientName: r.recipient?.name ?? null,
        recipientId: r.recipient?.id ?? null,
      };
    })
    .filter((r) => r.daysAway <= withinDays)
    .sort((a, b) => a.daysAway - b.daysAway);
}
