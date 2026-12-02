import type { Metadata } from "next";
import Link from "next/link";
import { deleteRecipient, deleteReminder } from "@/app/actions/account";
import { AddRecipientForm, AddReminderForm } from "@/components/AccountForms";
import { FlowerArt } from "@/components/FlowerArt";
import { requireUser } from "@/lib/auth";
import { COLOURS, FEELINGS, type FeelingId } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { CITIES, getCity, saNow } from "@/lib/delivery";
import { csv, prettyDate, prettyMonthDay } from "@/lib/format";
import { nextOccurrence, recommendForRecipient } from "@/lib/personalise";

export const metadata: Metadata = { title: "People and dates" };

export default async function RecipientsPage() {
  const user = await requireUser("/account/recipients");
  const [recipients, reminders, occasions] = await Promise.all([
    prisma.recipient.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      include: { _count: { select: { orders: { where: { status: { not: "pending" } } }, giftLinks: true } } },
    }),
    prisma.reminder.findMany({ where: { userId: user.id }, include: { recipient: true } }),
    prisma.occasion.findMany({ orderBy: { sortOrder: "asc" }, select: { slug: true, name: true, feeling: true } }),
  ]);
  const picks = await Promise.all(recipients.map((r) => recommendForRecipient(r, 3)));
  const today = saNow().date;
  const sortedReminders = reminders
    .map((r) => ({ ...r, next: nextOccurrence(r.monthDay, today) }))
    .sort((a, b) => a.next.localeCompare(b.next));

  const occasionGroups = (Object.keys(FEELINGS) as FeelingId[]).map((f) => ({
    label: FEELINGS[f].label,
    options: occasions.filter((o) => o.feeling === f).map((o) => ({ value: o.slug, label: o.name })),
  }));

  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <section>
        <h2 className="text-[1.6rem]">The people you send to</h2>
        <p className="mt-1 text-sm text-muted">When someone picks on a choice link, we save the colours and flowers they chose here.</p>
        <ul className="mt-5 space-y-4">
          {recipients.map((r, i) => {
            const likedColours = csv(r.likedColours);
            const likedFlowers = csv(r.likedFlowers);
            return (
              <li key={r.id} className="rounded-[var(--radius-card)] bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold">{r.name}</p>
                    <p className="text-sm text-muted">
                      {[r.relationship, r.addressLine ? `${r.suburb ?? ""}${r.city ? `, ${getCity(r.city)?.name}` : ""}` : null, `${r._count.orders} ${r._count.orders === 1 ? "order" : "orders"}`]
                        .filter(Boolean)
                        .join(". ")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/let-them-choose?recipient=${r.id}`} className="btn btn-ghost min-h-9 py-1.5 text-sm">Let them choose</Link>
                  </div>
                </div>

                {(likedColours.length > 0 || likedFlowers.length > 0 || r.notes) && (
                  <div className="mt-4 rounded-xl bg-mist p-3 text-sm">
                    {likedColours.length > 0 && (
                      <p className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold">Loves</span>
                        {likedColours.map((c) => (
                          <span key={c} className="flex items-center gap-1 capitalize">
                            <span className="size-3 rounded-full ring-1 ring-black/10" style={{ background: COLOURS[c] }} />
                            {c}
                          </span>
                        ))}
                        {likedFlowers.length > 0 && <span className="capitalize">and {likedFlowers.join(", ")}</span>}
                      </p>
                    )}
                    {r.notes && <p className="mt-1"><span className="font-semibold">Note:</span> {r.notes}</p>}
                  </div>
                )}

                {picks[i].length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-semibold">They&rsquo;d probably love</p>
                    <div className="mt-2 flex gap-3 overflow-x-auto">
                      {picks[i].map(({ product }) => (
                        <Link key={product.slug} href={`/shop/${product.slug}`} className="flex w-36 shrink-0 items-center gap-2 rounded-xl bg-mist p-2 text-sm hover:ring-2 hover:ring-line">
                          <span className="size-10 shrink-0"><FlowerArt art={product.art} seed={product.slug} image={product.image} className="size-full rounded-lg" /></span>
                          <span className="leading-tight">{product.name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <form action={deleteRecipient} className="mt-4">
                  <input type="hidden" name="id" value={r.id} />
                  <button type="submit" className="text-xs text-muted underline underline-offset-2 hover:text-protea-deep">Remove {r.name}</button>
                </form>
              </li>
            );
          })}
        </ul>
        <div className="mt-6">
          <AddRecipientForm cities={CITIES.map((c) => ({ id: c.id, name: c.name }))} />
        </div>
      </section>

      <section>
        <h2 className="text-[1.6rem]">Dates to remember</h2>
        <p className="mt-1 text-sm text-muted">We&rsquo;ll remind you a week before, with ideas.</p>
        {sortedReminders.length > 0 ? (
          <ul className="mt-5 divide-y divide-line rounded-[var(--radius-card)] bg-white">
            {sortedReminders.map((r) => (
              <li key={r.id} className="flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{r.label}</p>
                  <p className="text-sm text-muted">
                    {prettyMonthDay(r.monthDay)}{r.recipient ? `, ${r.recipient.name}` : ""}. Next: {prettyDate(r.next)}
                  </p>
                </div>
                <form action={deleteReminder}>
                  <input type="hidden" name="id" value={r.id} />
                  <button type="submit" className="text-sm text-muted underline underline-offset-2 hover:text-protea-deep">Remove</button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-muted">No dates yet. Add birthdays and anniversaries and we&rsquo;ll nudge you in time.</p>
        )}
        <div className="mt-6">
          <AddReminderForm recipients={recipients.map((r) => ({ id: r.id, name: r.name }))} occasionGroups={occasionGroups} />
        </div>
      </section>
    </div>
  );
}
