"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { placeOrder, type CheckoutState } from "@/app/actions/checkout";
import { ADDRESS_TYPES } from "@/lib/catalog";
import {
  CITIES,
  DELIVERY_OPTIONS,
  WINDOWS,
  availability,
  deliveryFee,
  getCity,
  weekdayOf,
  type SaNow,
} from "@/lib/delivery";
import { prettyDate, rand } from "@/lib/format";
import { FlowerArt } from "./FlowerArt";
import { Icon } from "./Icon";

export type SavedRecipient = {
  id: string;
  name: string;
  relationship: string | null;
  phone: string;
  addressLine: string;
  suburb: string;
  city: string;
  postalCode: string;
  addressType: string;
  notes: string | null;
  likes: string[];
};

type Props = {
  now: SaNow;
  lines: { key: string; name: string; qty: number; lineTotal: number; art: string; artSeed: string; image: string | null }[];
  subtotal: number;
  member: { name: string; email: string; tierName: string; discountRate: number; freeDelivery: boolean } | null;
  recipients: SavedRecipient[];
  cardMessages: string[];
  occasionName: string | null;
  giftLink: {
    recipientName: string;
    recipientId: string | null;
    phone: string;
    addressLine: string;
    suburb: string;
    city: string;
    postalCode: string;
    addressType: string;
    preferredDate: string | null;
  } | null;
  /** Details from a checkout that was cancelled on PayFast, so the sender doesn't retype them. */
  resume: CheckoutResume | null;
  /** PayFast sandbox: test payments only. */
  sandbox: boolean;
};

export type CheckoutResume = {
  recipientId: string | null;
  recipientName: string;
  phone: string;
  addressLine: string;
  suburb: string;
  city: string;
  postalCode: string;
  addressType: string;
  deliveryOption: string;
  deliveryDate: string;
  deliveryWindow: string | null;
  deliveryInstructions: string;
  cardMessage: string;
  cardSignOff: string;
  anonymous: boolean;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
};

export function CheckoutForm({ now, lines, subtotal, member, recipients, cardMessages, occasionName, giftLink, resume, sandbox }: Props) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, undefined);

  // placeOrder answers with a signed form; post it to PayFast's hosted page.
  const payForm = useRef<HTMLFormElement>(null);
  const redirecting = Boolean(state?.payfast);
  useEffect(() => {
    if (state?.payfast) payForm.current?.submit();
  }, [state]);

  const initial = resume ?? giftLink ?? null;
  const [recipientId, setRecipientId] = useState<string>(initial?.recipientId ?? "");
  const [recipient, setRecipient] = useState({
    name: initial?.recipientName ?? "",
    phone: initial?.phone ?? "",
    addressLine: initial?.addressLine ?? "",
    suburb: initial?.suburb ?? "",
    postalCode: initial?.postalCode ?? "",
    addressType: initial?.addressType || "home",
  });
  const [city, setCity] = useState<string>(initial?.city || "johannesburg");
  const [option, setOption] = useState<string>(resume?.deliveryOption ?? (giftLink?.preferredDate ? "scheduled" : "same-day"));
  const [date, setDate] = useState<string>(resume?.deliveryDate ?? giftLink?.preferredDate ?? "");
  const [windowId, setWindowId] = useState<string>(resume?.deliveryWindow ?? "morning");
  const [card, setCard] = useState(resume?.cardMessage ?? "");

  const options = useMemo(() => DELIVERY_OPTIONS.map((o) => ({ ...o, a: availability(o.id, city, now) })), [city, now]);
  const selected = options.find((o) => o.id === option);
  // If the selected option becomes unavailable (e.g. city change), fall back to the first available one.
  const effective = selected?.a.available ? selected : options.find((o) => o.a.available);
  const a = effective?.a;

  const discount = member ? Math.round(subtotal * member.discountRate) : 0;
  const fee = effective ? deliveryFee(effective.id, city, subtotal, member?.freeDelivery ?? false) : 0;
  const total = subtotal - discount + fee;

  const dateValue = a?.fixedDate ?? (date && date >= (a?.earliestDate ?? "") ? date : "");
  const sundayPicked = dateValue && !a?.allowSunday && weekdayOf(dateValue) === 0;
  const chosen = recipients.find((r) => r.id === recipientId);

  function pickRecipient(id: string) {
    setRecipientId(id);
    const r = recipients.find((x) => x.id === id);
    if (!r) return;
    setRecipient({ name: r.name, phone: r.phone, addressLine: r.addressLine, suburb: r.suburb, postalCode: r.postalCode, addressType: r.addressType || "home" });
    if (r.city && getCity(r.city)) setCity(r.city);
  }

  const set = (k: keyof typeof recipient) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setRecipient((s) => ({ ...s, [k]: e.target.value }));

  return (
    <>
    <form action={action} className="mt-6 grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
      <div className="space-y-6">
        {giftLink && (
          <p className="gift-tag p-4 text-sm">
            <span className="font-semibold">{giftLink.recipientName} filled in their delivery details</span>
            {giftLink.preferredDate ? ` and would like delivery on ${prettyDate(giftLink.preferredDate)}` : ""}. Check them below.
          </p>
        )}

        {/* Recipient ----------------------------------------------------- */}
        <fieldset className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
          <legend className="sr-only">Recipient</legend>
          <h2 className="font-sans text-lg font-bold">Who are they for?</h2>
          {recipients.length > 0 && (
            <div className="mt-4">
              <label htmlFor="saved" className="label">Saved recipients</label>
              <select id="saved" className="field" value={recipientId} onChange={(e) => pickRecipient(e.target.value)}>
                <option value="">Someone new</option>
                {recipients.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                    {r.relationship ? ` (${r.relationship})` : ""}
                  </option>
                ))}
              </select>
              {chosen && (chosen.notes || chosen.likes.length > 0) && (
                <p className="hint">
                  {chosen.likes.length > 0 && <>They like {chosen.likes.join(", ")}. </>}
                  {chosen.notes}
                </p>
              )}
            </div>
          )}
          <input type="hidden" name="recipientId" value={recipientId} />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="recipientName" className="label">Their name</label>
              <input id="recipientName" name="recipientName" required className="field" value={recipient.name} onChange={set("name")} autoComplete="off" />
            </div>
            <div>
              <label htmlFor="recipientPhone" className="label">Their phone number</label>
              <input id="recipientPhone" name="recipientPhone" type="tel" required className="field" value={recipient.phone} onChange={set("phone")} autoComplete="off" />
              <p className="hint">The driver calls only if they can&rsquo;t find the address.</p>
            </div>
          </div>
        </fieldset>

        {/* Delivery ------------------------------------------------------ */}
        <fieldset className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
          <legend className="sr-only">Delivery</legend>
          <h2 className="font-sans text-lg font-bold">Delivery</h2>
          <div className="mt-4 max-w-sm">
            <label htmlFor="city" className="label">Delivery city</label>
            <select id="city" name="city" className="field" value={city} onChange={(e) => setCity(e.target.value)}>
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Delivery option">
            {options.map((o) => {
              const fee0 = deliveryFee(o.id, city, subtotal, member?.freeDelivery ?? false);
              const checked = effective?.id === o.id;
              return (
                <label
                  key={o.id}
                  className={`relative flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition-colors ${checked ? "border-ink bg-sage/50" : "border-line"} ${o.a.available ? "" : "cursor-not-allowed opacity-55"}`}
                >
                  <input
                    type="radio"
                    name="deliveryOption"
                    value={o.id}
                    checked={checked}
                    disabled={!o.a.available}
                    onChange={() => setOption(o.id)}
                    className="mt-1 size-4 accent-[var(--color-ink)]"
                  />
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="font-semibold">{o.name}</span>
                      <span className="text-sm font-semibold">{fee0 === 0 ? "Free" : rand(fee0)}</span>
                    </span>
                    <span className="mt-1 block text-sm text-muted">{o.a.available ? o.summary : o.a.reason}</span>
                    {o.a.available && o.a.fixedDate && <span className="mt-1 block text-sm font-medium">{prettyDate(o.a.fixedDate)}</span>}
                  </span>
                </label>
              );
            })}
          </div>

          {a?.needsDate && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="deliveryDate" className="label">{effective?.id === "collect" ? "Collection date" : "Delivery date"}</label>
                <input
                  id="deliveryDate"
                  type="date"
                  className="field"
                  min={a.earliestDate}
                  max={a.latestDate}
                  value={dateValue}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
                {sundayPicked ? (
                  <p className="hint font-medium text-protea-deep">We don&rsquo;t deliver on Sundays. Choose another day.</p>
                ) : (
                  <p className="hint">Earliest: {prettyDate(a.earliestDate)}.</p>
                )}
              </div>
              {a.needsWindow && (
                <fieldset>
                  <legend className="label">Window</legend>
                  <div className="space-y-2">
                    {Object.entries(WINDOWS).map(([id, label]) => (
                      <label key={id} className="flex items-center gap-2 text-sm">
                        <input type="radio" name="deliveryWindow" value={id} checked={windowId === id} onChange={() => setWindowId(id)} className="size-4 accent-[var(--color-ink)]" />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
            </div>
          )}
          <input type="hidden" name="deliveryDate" value={dateValue} />

          {effective?.id !== "collect" ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="addressType" className="label">Delivering to a</label>
                <select id="addressType" name="addressType" className="field" value={recipient.addressType} onChange={set("addressType")}>
                  {Object.entries(ADDRESS_TYPES).map(([id, label]) => (
                    <option key={id} value={id}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="addressLine" className="label">Street address{recipient.addressType === "office" ? ", company and floor" : recipient.addressType === "hospital" ? ", ward and room" : ""}</label>
                <input id="addressLine" name="addressLine" required className="field" value={recipient.addressLine} onChange={set("addressLine")} autoComplete="off" />
              </div>
              <div>
                <label htmlFor="suburb" className="label">Suburb</label>
                <input id="suburb" name="suburb" required className="field" value={recipient.suburb} onChange={set("suburb")} autoComplete="off" />
              </div>
              <div>
                <label htmlFor="postalCode" className="label">Postal code <span className="font-normal text-muted">(optional)</span></label>
                <input id="postalCode" name="postalCode" inputMode="numeric" className="field" value={recipient.postalCode} onChange={set("postalCode")} autoComplete="off" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="deliveryInstructions" className="label">Delivery instructions <span className="font-normal text-muted">(optional)</span></label>
                <textarea
                  id="deliveryInstructions"
                  name="deliveryInstructions"
                  rows={2}
                  maxLength={300}
                  className="field"
                  defaultValue={resume?.deliveryInstructions}
                  placeholder={recipient.addressType === "service" ? "Venue name, service time and family name" : "Gate code, landmarks, or \"it's a surprise, don't call ahead\""}
                />
              </div>
            </div>
          ) : (
            <p className="mt-5 flex gap-2 rounded-xl bg-sage p-4 text-sm">
              <Icon name="pin" className="size-5 shrink-0" />
              Collect from Belinda Blossoms, Rosebank, Johannesburg. We&rsquo;ll send you a message when it&rsquo;s ready.
            </p>
          )}
        </fieldset>

        {/* Card ---------------------------------------------------------- */}
        <fieldset className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
          <legend className="sr-only">Card message</legend>
          <h2 className="font-sans text-lg font-bold">Card message</h2>
          <p className="mt-1 text-sm text-muted">A printed card is free with every order.</p>
          {cardMessages.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold">Ideas for {occasionName?.toLowerCase()}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {cardMessages.map((m) => (
                  <button key={m} type="button" className="chip h-auto whitespace-normal py-1.5 text-left" onClick={() => setCard(m)}>
                    {m}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="mt-4">
            <label htmlFor="cardMessage" className="label">Your message</label>
            <textarea id="cardMessage" name="cardMessage" rows={4} maxLength={300} className="field hand text-lg leading-snug" value={card} onChange={(e) => setCard(e.target.value)} />
            <p className="hint text-right">{300 - card.length} characters left</p>
          </div>
          <div className="mt-2 grid gap-4 sm:grid-cols-2 sm:items-end">
            <div>
              <label htmlFor="cardSignOff" className="label">Sign it from</label>
              <input id="cardSignOff" name="cardSignOff" className="field" defaultValue={resume?.cardSignOff ?? (member ? member.name.split(" ")[0] : "")} maxLength={60} />
            </div>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" name="anonymous" defaultChecked={resume?.anonymous} className="size-4 accent-[var(--color-ink)]" />
              Send anonymously (we won&rsquo;t say who it&rsquo;s from)
            </label>
          </div>
        </fieldset>

        {/* Sender -------------------------------------------------------- */}
        {!member && (
          <fieldset className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
            <legend className="sr-only">Your details</legend>
            <h2 className="font-sans text-lg font-bold">Your details</h2>
            <p className="mt-1 text-sm text-muted">
              <Link href="/login?next=/checkout" className="font-semibold text-ink underline underline-offset-2">Sign in</Link> to save recipients, get date reminders and unlock member discounts.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="senderName" className="label">Your name</label>
                <input id="senderName" name="senderName" required autoComplete="name" className="field" defaultValue={resume?.senderName} />
              </div>
              <div>
                <label htmlFor="senderEmail" className="label">Email for your receipt</label>
                <input id="senderEmail" name="senderEmail" type="email" required autoComplete="email" className="field" defaultValue={resume?.senderEmail} />
              </div>
              <div>
                <label htmlFor="senderPhone" className="label">Your mobile <span className="font-normal text-muted">(optional)</span></label>
                <input id="senderPhone" name="senderPhone" type="tel" autoComplete="tel" className="field" defaultValue={resume?.senderPhone} />
              </div>
            </div>
          </fieldset>
        )}

        {/* Payment ------------------------------------------------------- */}
        <fieldset className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
          <legend className="sr-only">Payment</legend>
          <h2 className="font-sans text-lg font-bold">Payment</h2>
          <p className="mt-2 flex gap-2 text-sm">
            <Icon name="lock" className="size-5 shrink-0" />
            <span>
              You&rsquo;ll pay on PayFast&rsquo;s secure page with card, Instant EFT, SnapScan, Zapper, Apple Pay and more. We never see your card details.
            </span>
          </p>
          {sandbox && (
            <p className="mt-3 rounded-lg bg-pollen-tint px-3 py-2 text-sm">PayFast sandbox: test payments only. No money changes hands.</p>
          )}
          {member && (
            <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" name="saveRecipient" defaultChecked className="size-4 accent-[var(--color-ink)]" />
                {recipientId ? "Update their saved details" : "Save them to my recipients"}
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="remindNextYear" className="size-4 accent-[var(--color-ink)]" />
                Remind me a week before this date next year
              </label>
            </div>
          )}
        </fieldset>
      </div>

      {/* Summary --------------------------------------------------------- */}
      <aside className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6 lg:sticky lg:top-32">
        <h2 className="font-sans text-lg font-bold">Order summary</h2>
        <ul className="mt-4 space-y-3">
          {lines.map((l) => (
            <li key={l.key} className="flex items-center gap-3 text-sm">
              <span className="size-12 shrink-0 overflow-hidden rounded-lg bg-mist">
                <FlowerArt art={l.art} seed={l.artSeed} image={l.image} className="size-full p-0.5" />
              </span>
              <span className="min-w-0 flex-1 leading-snug">
                {l.qty > 1 && <span className="font-semibold">{l.qty} × </span>}
                {l.name}
              </span>
              <span className="shrink-0 font-medium">{rand(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{rand(subtotal)}</dd></div>
          {discount > 0 && (
            <div className="flex justify-between text-leaf"><dt>{member?.tierName} member discount</dt><dd>&minus;{rand(discount)}</dd></div>
          )}
          <div className="flex justify-between">
            <dt>Delivery{effective ? `, ${effective.name.toLowerCase()}` : ""}</dt>
            <dd>{fee === 0 ? "Free" : rand(fee)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Total</dt><dd>{rand(total)}</dd></div>
        </dl>
        {state?.error && (
          <p role="alert" className="mt-4 rounded-xl bg-protea-tint px-4 py-3 text-sm font-medium text-protea-deep">{state.error}</p>
        )}
        <button
          type="submit"
          className="btn btn-primary mt-5 w-full text-base"
          disabled={pending || redirecting || !effective || Boolean(sundayPicked) || (a?.needsDate && !dateValue)}
        >
          {pending ? "Placing your order…" : redirecting ? "Taking you to PayFast…" : `Pay ${rand(total)}`}
        </button>
        <p className="mt-3 text-center text-xs text-muted">Prices include VAT. Secure payment by PayFast.</p>
      </aside>
    </form>

    {state?.payfast && (
      // Posted automatically by the effect above; the button is the fallback if that's blocked.
      <form ref={payForm} action={state.payfast.action} method="post" className="mt-4 text-center">
        {state.payfast.fields.map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <button type="submit" className="btn btn-ink">Continue to PayFast</button>
      </form>
    )}
    </>
  );
}
