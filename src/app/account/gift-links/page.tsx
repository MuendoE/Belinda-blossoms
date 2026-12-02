import type { Metadata } from "next";
import Link from "next/link";
import { FlowerArt } from "@/components/FlowerArt";
import { Icon } from "@/components/Icon";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rand, timeAgo } from "@/lib/format";
import { STATUS_LABELS, linkState } from "@/lib/giftLinks";

export const metadata: Metadata = { title: "Your choice links" };

const BADGE: Record<string, string> = {
  open: "bg-sage",
  chosen: "bg-protea text-white",
  ordered: "bg-ink text-white",
  cancelled: "bg-line",
  expired: "bg-line",
};

export default async function GiftLinksPage() {
  const user = await requireUser("/account/gift-links");
  const links = await prisma.giftLink.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { occasion: true, items: { include: { product: true } } },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-muted">Links you&rsquo;ve sent. When someone makes their choice, it shows up here with prices for you to review.</p>
        <Link href="/let-them-choose" className="btn btn-primary">
          <Icon name="link" className="size-4" />
          New choice link
        </Link>
      </div>

      {links.length === 0 ? (
        <div className="mt-6 rounded-[var(--radius-card)] bg-white p-8 text-center">
          <p className="font-semibold">You haven&rsquo;t sent a choice link yet.</p>
          <p className="mt-1 text-muted">Send one and they pick their own flowers without seeing the price.</p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {links.map((l) => {
            const state = linkState(l);
            const first = l.items.find((i) => i.product.category !== "extra")?.product;
            return (
              <li key={l.id}>
                <Link href={`/account/gift-links/${l.id}`} className="flex items-center gap-4 rounded-2xl bg-white p-4 hover:ring-2 hover:ring-line">
                  <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-kraft-tint">
                    {first ? <FlowerArt art={first.art} seed={first.slug} image={first.image} className="size-full p-1" /> : <Icon name="gift" className="size-7 text-kraft" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">For {l.recipientName}</p>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${BADGE[state]}`}>{STATUS_LABELS[state]}</span>
                    </div>
                    <p className="mt-0.5 truncate text-sm text-muted">
                      {l.occasion?.name ?? "Just because"}, {l.budget ? `up to ${rand(l.budget)}` : "no limit"}
                    </p>
                    <p className="text-xs text-muted">Created {timeAgo(l.createdAt)}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
