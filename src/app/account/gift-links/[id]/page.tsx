import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelGiftLink, payForGiftLink } from "@/app/actions/giftLinks";
import { FlowerArt } from "@/components/FlowerArt";
import { Icon } from "@/components/Icon";
import { ShareLink } from "@/components/ShareLink";
import { artTint, parseArt } from "@/lib/art";
import { requireUser } from "@/lib/auth";
import { ADDRESS_TYPES, COLOURS, GIFT_LINK_GROUPS, type GiftLinkGroup } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { getCity } from "@/lib/delivery";
import { csv, firstName, prettyDate, rand, timeAgo } from "@/lib/format";
import { linkState } from "@/lib/giftLinks";
import { appUrl } from "@/lib/notify";

export const metadata: Metadata = { title: "Choice link" };

const STEPS = ["Link created", "Opened", "Chosen", "Paid and sent"];

export default async function GiftLinkPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const user = await requireUser(`/account/gift-links/${id}`);
  const link = await prisma.giftLink.findFirst({
    where: { id, userId: user.id },
    include: { occasion: true, items: { include: { product: true } }, order: true, recipient: true },
  });
  if (!link) notFound();

  const state = linkState(link);
  const step = state === "ordered" ? 3 : state === "chosen" ? 2 : link.openedAt ? 1 : 0;
  const subtotal = link.items.reduce((n, i) => n + i.product.price * i.quantity, 0);
  const groups = csv(link.categories).map((g) => GIFT_LINK_GROUPS[g as GiftLinkGroup]?.label).filter(Boolean);
  const url = appUrl(`/g/${link.token}`);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
      <div className="space-y-6">
        <Link href="/account/gift-links" className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
          <Icon name="chevronLeft" className="size-4" />
          All choice links
        </Link>

        <div>
          <h2 className="text-[1.9rem]">For {link.recipientName}</h2>
          <p className="mt-1 text-muted">
            {link.occasion?.name ?? "Just because"}. {link.budget ? `Budget up to ${rand(link.budget)}` : "No budget limit"}. Choosing from {groups.join(", ").toLowerCase()}.
          </p>
        </div>

        {state !== "cancelled" && state !== "expired" && (
          <ol className="grid grid-cols-4 gap-2" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li key={s}>
                <span className={`block h-1.5 rounded-full ${i <= step ? "bg-protea" : "bg-line"}`} />
                <span className={`mt-2 block text-xs sm:text-sm ${i <= step ? "font-semibold" : "text-muted"}`} aria-current={i === step ? "step" : undefined}>{s}</span>
              </li>
            ))}
          </ol>
        )}

        {state === "open" && (
          <section className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
            {created && (
              <p role="status" className="animate-rise mb-5 flex items-center gap-2 rounded-xl bg-sage px-4 py-3 text-sm font-medium">
                <Icon name="check" className="size-4 text-leaf" strokeWidth={2.5} />
                Your link is ready. Send it to {link.recipientName} however you like.
              </p>
            )}
            <ShareLink url={url} recipientName={link.recipientName} senderFirstName={firstName(user.name)} />
            <p className="mt-4 text-sm text-muted">
              {link.openedAt ? `${link.recipientName} opened it ${timeAgo(link.openedAt)}.` : "Not opened yet."} It expires on {prettyDate(link.expiresAt.toISOString().slice(0, 10))}.
            </p>
          </section>
        )}

        {(state === "chosen" || state === "ordered") && (
          <section className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
            <h3 className="font-sans text-lg font-bold">
              {link.recipientName} chose {link.chosenAt ? <span className="font-normal text-muted">{timeAgo(link.chosenAt)}</span> : null}
            </h3>
            <ul className="mt-4 divide-y divide-line">
              {link.items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 py-3">
                  <Link href={`/shop/${i.product.slug}`} className="size-20 shrink-0 overflow-hidden rounded-xl" style={{ background: artTint(parseArt(i.product.art)) }}>
                    <FlowerArt art={i.product.art} seed={i.product.slug} image={i.product.image} className="size-full p-1" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{i.product.name}</p>
                    <p className="text-sm text-muted">{i.product.shortDescription}</p>
                  </div>
                  <p className="font-semibold">{rand(i.product.price * i.quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-line pt-4">
              <span className="font-semibold">Subtotal</span>
              <span className="text-lg font-semibold">{rand(subtotal)}</span>
            </div>
            {link.budget && (
              <p className="mt-1 text-right text-sm text-muted">{rand(link.budget - subtotal)} under your budget</p>
            )}

            {link.responseNote && (
              <div className="gift-tag mt-5 p-4">
                <p className="hand text-lg leading-snug">{link.responseNote}</p>
                <p className="hand mt-1 text-right">{link.recipientName}</p>
              </div>
            )}

            {state === "chosen" && (
              <form action={payForGiftLink} className="mt-6">
                <input type="hidden" name="id" value={link.id} />
                <button type="submit" className="btn btn-primary w-full text-base sm:w-auto">Choose delivery and pay</button>
                <p className="mt-2 text-sm text-muted">This replaces anything currently in your cart. You can still add extras before paying.</p>
              </form>
            )}
            {state === "ordered" && link.order && (
              <Link href={`/orders/${link.order.reference}`} className="btn btn-ink mt-6">View order {link.order.reference}</Link>
            )}
          </section>
        )}

        {(state === "cancelled" || state === "expired") && (
          <section className="rounded-[var(--radius-card)] bg-white p-6">
            <p className="font-semibold">{state === "cancelled" ? "You cancelled this link." : "This link expired before they chose."}</p>
            <p className="mt-1 text-muted">They can no longer open it.</p>
            <Link href={`/let-them-choose${link.recipientId ? `?recipient=${link.recipientId}` : ""}`} className="btn btn-primary mt-4">Send a new link</Link>
          </section>
        )}
      </div>

      <aside className="space-y-4">
        <div className="gift-tag p-5">
          <p className="text-sm font-semibold text-muted">Your message</p>
          <p className="hand mt-2 text-lg leading-snug">{link.message}</p>
        </div>

        {(state === "chosen" || state === "ordered") && (
          <div className="rounded-[var(--radius-card)] bg-white p-5 text-sm">
            <p className="font-semibold">Delivery details</p>
            {link.addressLine ? (
              <p className="mt-2 text-muted">
                {link.addressLine}, {link.suburb}, {getCity(link.city ?? "")?.name}
                {link.addressType && link.addressType !== "home" ? ` (${ADDRESS_TYPES[link.addressType as keyof typeof ADDRESS_TYPES]})` : ""}
              </p>
            ) : (
              <p className="mt-2 text-muted">You&rsquo;ll add the address at checkout.</p>
            )}
            {link.preferredDate && <p className="mt-2">Would like it on <span className="font-semibold">{prettyDate(link.preferredDate)}</span></p>}
            {csv(link.likedColours).length > 0 && (
              <div className="mt-3">
                <p className="font-semibold">Colours they love</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {csv(link.likedColours).map((c) => (
                    <li key={c} className="flex items-center gap-1.5 rounded-full bg-mist px-2.5 py-1 capitalize">
                      <span className="size-3 rounded-full ring-1 ring-black/10" style={{ background: COLOURS[c] }} />
                      {c}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-muted">Saved to {link.recipient?.name ?? link.recipientName}&rsquo;s profile for next time.</p>
              </div>
            )}
          </div>
        )}

        {(state === "open" || state === "chosen") && (
          <form action={cancelGiftLink} className="text-center">
            <input type="hidden" name="id" value={link.id} />
            <button type="submit" className="text-sm text-muted underline underline-offset-2 hover:text-protea-deep">Cancel this link</button>
          </form>
        )}
      </aside>
    </div>
  );
}
