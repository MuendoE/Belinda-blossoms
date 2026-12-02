import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { ProductArt } from "@/components/ProductCard";
import { requireAdmin } from "@/lib/auth";
import { GIFT_LINK_GROUPS, type GiftLinkGroup } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { csv, prettyDate, rand, timeAgo } from "@/lib/format";
import { linkState, type LinkState } from "@/lib/giftLinks";

export const metadata: Metadata = { title: "Choice links" };

type Search = Record<string, string | string[] | undefined>;

// Staff-facing wording (the sender-facing labels talk to "you").
const STATES: Record<LinkState, { label: string; badge: string }> = {
  open: { label: "Waiting for the recipient", badge: "bg-sage" },
  chosen: { label: "Chosen, waiting for payment", badge: "bg-protea text-white" },
  ordered: { label: "Ordered", badge: "bg-ink text-white" },
  expired: { label: "Expired", badge: "bg-line" },
  cancelled: { label: "Cancelled", badge: "bg-line" },
};
const STATE_ORDER: LinkState[] = ["chosen", "open", "ordered", "expired", "cancelled"];

export default async function AdminGiftLinksPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin("/admin/gift-links");
  const raw = (await searchParams).state;
  const filter = (Array.isArray(raw) ? raw[0] : raw) as LinkState | undefined;

  const links = await prisma.giftLink.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      user: { select: { name: true, email: true } },
      occasion: { select: { name: true } },
      order: { select: { reference: true, status: true } },
      items: { include: { product: { select: { slug: true, name: true, art: true, image: true, price: true } } } },
    },
  });
  const now = new Date();
  const withState = links.map((l) => ({ ...l, state: linkState(l, now) }));
  const counts = Object.fromEntries(STATE_ORDER.map((s) => [s, withState.filter((l) => l.state === s).length])) as Record<LinkState, number>;
  const active = filter && filter in STATES ? filter : undefined;
  const visible = active ? withState.filter((l) => l.state === active) : withState;

  return (
    <div>
      <p className="max-w-2xl text-muted">
        Every &ldquo;Let them choose&rdquo; link, newest first. This view is read-only: senders manage their own links, and a link becomes an order on the board once the sender pays.
      </p>

      <nav aria-label="Filter by state" className="scroll-row mt-5">
        <Link href="/admin/gift-links" className="chip" aria-current={!active ? "true" : undefined}>
          All <span className="text-xs opacity-75">{withState.length}</span>
        </Link>
        {STATE_ORDER.map((s) => (
          <Link key={s} href={`/admin/gift-links?state=${s}`} className="chip" aria-current={active === s ? "true" : undefined}>
            {STATES[s].label} <span className="text-xs opacity-75">{counts[s]}</span>
          </Link>
        ))}
      </nav>

      {visible.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white p-8 text-center text-muted">No choice links {active ? "in this state" : "yet"}.</p>
      ) : (
        <ul className="mt-5 grid gap-4 lg:grid-cols-2">
          {visible.map((l) => {
            const total = l.items.reduce((n, i) => n + i.product.price * i.quantity, 0);
            const groups = csv(l.categories)
              .map((g) => GIFT_LINK_GROUPS[g as GiftLinkGroup]?.label ?? g)
              .join(", ");
            return (
              <li key={l.id} className="rounded-[var(--radius-card)] bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-sans text-lg font-bold">For {l.recipientName}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATES[l.state].badge}`}>{STATES[l.state].label}</span>
                </div>
                <p className="mt-0.5 text-sm text-muted">
                  From {l.user.name} ({l.user.email}) · {l.occasion?.name ?? "Just because"}
                </p>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-muted">Budget</dt>
                    <dd className="font-medium">{l.budget ? `Up to ${rand(l.budget)}` : "No limit"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Can choose</dt>
                    <dd className="font-medium">{groups || "Anything"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Created</dt>
                    <dd className="font-medium">{timeAgo(l.createdAt, now)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Opened</dt>
                    <dd className="font-medium">{l.openedAt ? timeAgo(l.openedAt, now) : "Not yet"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Chosen</dt>
                    <dd className="font-medium">{l.chosenAt ? timeAgo(l.chosenAt, now) : "Not yet"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{l.expiresAt < now ? "Expired" : "Expires"}</dt>
                    <dd className="font-medium">{prettyDate(l.expiresAt.toISOString().slice(0, 10))}</dd>
                  </div>
                </dl>

                {l.items.length > 0 && (
                  <div className="mt-4 border-t border-line pt-3">
                    <p className="text-sm font-semibold">Their picks · {rand(total)}</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {l.items.map((i) => (
                        <li key={i.id} className="flex items-center gap-2 rounded-xl bg-mist py-1 pl-1 pr-3 text-sm">
                          <ProductArt product={i.product} className="size-8 rounded-lg" />
                          {i.quantity > 1 && `${i.quantity} × `}
                          {i.product.name}
                        </li>
                      ))}
                    </ul>
                    {(l.preferredDate || l.city) && (
                      <p className="mt-2 text-sm text-muted">
                        {l.preferredDate && <>Would like it on {prettyDate(l.preferredDate)}. </>}
                        {l.suburb && l.city && <>Delivering to {l.suburb}.</>}
                      </p>
                    )}
                    {l.responseNote && <p className="hand mt-2 text-[1.05rem] leading-snug">&ldquo;{l.responseNote}&rdquo;</p>}
                  </div>
                )}

                {l.order && (
                  <Link href={`/admin/orders/${l.order.reference}/docket`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-leaf underline underline-offset-2">
                    Order {l.order.reference}
                    <Icon name="arrowRight" className="size-4" />
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
