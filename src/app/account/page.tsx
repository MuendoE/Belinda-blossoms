import type { Metadata } from "next";
import Link from "next/link";
import { markNotificationsRead, saveFavourites } from "@/app/actions/account";
import { FlowerArt } from "@/components/FlowerArt";
import { Icon } from "@/components/Icon";
import { ProductCard } from "@/components/ProductCard";
import { requireUser } from "@/lib/auth";
import { COLOURS, STYLES } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { prettyDate, rand, timeAgo } from "@/lib/format";
import { TIERS, recommendFor, tierFor, upcomingDates } from "@/lib/personalise";

export const metadata: Metadata = { title: "Your account" };

const FLOWER_CHOICES = ["rose", "protea", "sunflower", "peony", "tulip", "lily", "orchid", "ranunculus", "hydrangea", "gerbera", "fynbos", "succulent"];

export default async function AccountPage() {
  const user = await requireUser("/account");
  const [{ taste, picks }, upcoming, waiting, notifications, linkCount] = await Promise.all([
    recommendFor(user.id, 4),
    upcomingDates(user.id, 45),
    prisma.giftLink.findMany({ where: { userId: user.id, status: "chosen" }, include: { items: { include: { product: true } } } }),
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.giftLink.count({ where: { userId: user.id } }),
  ]);
  const { tier, next, toNext, progress } = tierFor(taste.orderCount);
  const unread = notifications.filter((n) => !n.read).length;
  const topColours = taste.colours.slice(0, 5);
  const topFlowers = taste.flowers.slice(0, 5);
  const topStyle = taste.styles[0]?.[0];

  return (
    <div className="space-y-10">
      {waiting.length > 0 && (
        <section className="space-y-3">
          {waiting.map((g) => (
            <Link key={g.id} href={`/account/gift-links/${g.id}`} className="flex items-center gap-4 rounded-2xl border-2 border-protea bg-white p-4">
              <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-protea-tint">
                {g.items[0] && <FlowerArt art={g.items[0].product.art} seed={g.items[0].product.slug} image={g.items[0].product.image} className="size-full p-1" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{g.recipientName} has made their choice</p>
                <p className="truncate text-sm text-muted">{g.items.map((i) => i.product.name).join(", ")}</p>
              </div>
              <span className="btn btn-primary hidden sm:inline-flex">Review and pay</span>
            </Link>
          ))}
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        {/* Membership ---------------------------------------------------- */}
        <section className="rounded-[var(--radius-card)] bg-ink p-6 text-white sm:p-7">
          <p className="text-sm text-white/70">Your membership</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-[2.2rem] leading-none">{tier.name}</p>
          {next ? (
            <>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label={`Progress to ${next.name}`}>
                <div className="h-full rounded-full bg-pollen" style={{ width: `${Math.max(6, progress * 100)}%` }} />
              </div>
              <p className="mt-2 text-sm text-white/80">
                {toNext} more {toNext === 1 ? "order" : "orders"} to {next.name}: {next.perks[0].toLowerCase()}.
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm text-white/80">You&rsquo;ve reached our top tier. Thank you.</p>
          )}
          <ul className="mt-5 space-y-1.5 text-sm">
            {tier.perks.map((p) => (
              <li key={p} className="flex gap-2"><Icon name="check" className="size-4 shrink-0 text-pollen" strokeWidth={2.5} />{p}</li>
            ))}
          </ul>
          <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-5 text-center">
            <div><dt className="text-xs text-white/70">Orders</dt><dd className="mt-1 text-xl font-semibold">{taste.orderCount}</dd></div>
            <div><dt className="text-xs text-white/70">Choice links</dt><dd className="mt-1 text-xl font-semibold">{linkCount}</dd></div>
            <div><dt className="text-xs text-white/70">Sent</dt><dd className="mt-1 text-xl font-semibold">{rand(taste.totalSpent)}</dd></div>
          </dl>
          <details className="mt-5 text-sm">
            <summary className="cursor-pointer text-white/80 underline underline-offset-2">How tiers work</summary>
            <ul className="mt-3 space-y-1 text-white/80">
              {TIERS.map((t) => (
                <li key={t.id}><span className="font-semibold text-white">{t.name}</span> from {t.min} {t.min === 1 ? "order" : "orders"}: {t.perks[0].toLowerCase()}</li>
              ))}
            </ul>
          </details>
        </section>

        {/* Taste profile ------------------------------------------------- */}
        <section className="rounded-[var(--radius-card)] bg-white p-6 sm:p-7">
          <h2 className="font-sans text-lg font-bold">What we&rsquo;ve learned about your taste</h2>
          {topColours.length || topFlowers.length ? (
            <>
              <p className="mt-1 text-sm text-muted">
                From {taste.orderCount ? `your ${taste.orderCount} ${taste.orderCount === 1 ? "order" : "orders"}` : "what you've told us"}. It updates every time you send.
              </p>
              {topColours.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-semibold">Colours you choose</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {topColours.map(([c]) => (
                      <li key={c} className="flex items-center gap-1.5 rounded-full bg-mist px-3 py-1 text-sm capitalize">
                        <span className="size-3.5 rounded-full ring-1 ring-black/10" style={{ background: COLOURS[c] }} />{c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {topFlowers.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-semibold">Flowers you come back to</p>
                  <p className="mt-1 text-sm capitalize">{topFlowers.map(([f]) => f).join(", ")}</p>
                </div>
              )}
              {topStyle && <p className="mt-4 text-sm"><span className="font-semibold">Your style:</span> {STYLES[topStyle]}</p>}
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">Send your first order, or tell us what you like below, and we&rsquo;ll start picking for you.</p>
          )}

          <details className="mt-5 rounded-xl bg-mist p-4">
            <summary className="cursor-pointer text-sm font-semibold">Tell us what you like</summary>
            <form action={saveFavourites} className="mt-4 space-y-4">
              <fieldset>
                <legend className="text-sm font-semibold">Colours</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {Object.entries(COLOURS).map(([name, hex]) => (
                    <label key={name} className="chip cursor-pointer capitalize has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white">
                      <input type="checkbox" name="colours" value={name} defaultChecked={taste.stated.colours.includes(name)} className="sr-only" />
                      <span className="size-3 rounded-full ring-1 ring-black/10" style={{ background: hex }} />
                      {name}
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-semibold">Flowers</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FLOWER_CHOICES.map((f) => (
                    <label key={f} className="chip cursor-pointer capitalize has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white">
                      <input type="checkbox" name="flowers" value={f} defaultChecked={taste.stated.flowers.includes(f)} className="sr-only" />
                      {f}
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="submit" className="btn btn-ink">Save preferences</button>
            </form>
          </details>
        </section>
      </div>

      {upcoming.length > 0 && (
        <section>
          <h2 className="text-[1.6rem]">Coming up</h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((u) => (
              <li key={u.id} className="rounded-2xl bg-white p-4">
                <div className="flex items-start gap-4">
                  <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-pollen-tint text-center">
                    <span className="font-[family-name:var(--font-display)] text-xl leading-none">{u.daysAway}</span>
                    <span className="text-[0.68rem] font-semibold text-muted">{u.daysAway === 1 ? "day" : "days"}</span>
                  </div>
                  <div>
                    <p className="font-semibold">{u.label}</p>
                    <p className="text-sm text-muted">{prettyDate(u.date)}{u.recipientName ? `, ${u.recipientName}` : ""}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={u.occasionSlug ? `/occasions/${u.occasionSlug}` : "/occasions"} className="btn btn-ink min-h-9 py-1.5 text-sm">Find a gift</Link>
                  <Link href={`/let-them-choose?${new URLSearchParams({ ...(u.recipientId ? { recipient: u.recipientId } : {}), ...(u.occasionSlug ? { occasion: u.occasionSlug } : {}) })}`} className="btn btn-ghost min-h-9 py-1.5 text-sm">Let them choose</Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {picks.length > 0 && (
        <section>
          <h2 className="text-[1.6rem]">Picked for you</h2>
          <p className="mt-1 text-sm text-muted">Based on your taste, with this season&rsquo;s flowers first. We leave out what you&rsquo;ve sent recently.</p>
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {picks.map(({ product, reason }) => (
              <ProductCard key={product.slug} product={product} reason={reason} />
            ))}
          </div>
        </section>
      )}

      <section id="notifications" className="scroll-mt-32">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[1.6rem]">Notifications</h2>
          {unread > 0 && (
            <form action={markNotificationsRead}>
              <button type="submit" className="text-sm font-semibold underline underline-offset-2">Mark all as read</button>
            </form>
          )}
        </div>
        {notifications.length ? (
          <ul className="mt-4 divide-y divide-line rounded-[var(--radius-card)] bg-white">
            {notifications.map((n) => (
              <li key={n.id}>
                <Link href={n.href ?? "/account"} className="flex gap-3 p-4 hover:bg-mist/60">
                  <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-protea"}`} aria-label={n.read ? undefined : "Unread"} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{n.title}</span>
                    <span className="block text-sm text-muted">{n.body}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted">{timeAgo(n.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted">Nothing yet. We&rsquo;ll let you know when someone opens or answers your choice links.</p>
        )}
      </section>
    </div>
  );
}
