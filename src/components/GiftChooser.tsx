"use client";

import { useActionState, useMemo, useState } from "react";
import type { GiftFormState } from "@/app/actions/giftLinks";
import { artTint, parseArt } from "@/lib/art";
import { ADDRESS_TYPES, COLOURS } from "@/lib/catalog";
import { MAX_EXTRAS, PETALS } from "@/lib/giftLinks";
import { FlowerArt } from "./FlowerArt";
import { Icon } from "./Icon";

/** What the recipient's browser receives. Deliberately has no price field. */
export type ChoiceItem = {
  slug: string;
  name: string;
  description: string;
  group: "flowers" | "plants" | "hampers" | "extras";
  art: string;
  image?: string | null;
  petals: number | null;
  inSeason: boolean;
};

type Props = {
  action: (state: GiftFormState, formData: FormData) => Promise<GiftFormState>;
  senderFirstName: string;
  recipientName: string;
  message: string;
  occasionName: string | null;
  budgeted: boolean;
  mains: ChoiceItem[];
  extras: ChoiceItem[];
  askAddress: boolean;
  cities: { id: string; name: string }[];
  minDate: string;
  maxDate: string;
  initial?: { main?: string; extras: string[] };
  startAt?: "welcome" | "choose";
};

const GROUP_LABELS = { flowers: "Flowers", plants: "Plants", hampers: "Hampers", extras: "Little extras" } as const;

export function PetalMeter({ used, total = PETALS, size = "md" }: { used: number; total?: number; size?: "sm" | "md" }) {
  const h = size === "sm" ? "h-3.5 w-2" : "h-5 w-3";
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${used} of ${total} petals used`}>
      {Array.from({ length: total }, (_, i) => (
        <svg key={i} viewBox="0 0 10 16" className={h} aria-hidden="true">
          <path d="M5 1C8 5 8 11 5 15 2 11 2 5 5 1Z" fill={i < used ? "#c9285f" : "#fff"} stroke="#c9285f" strokeWidth="1.2" />
        </svg>
      ))}
    </span>
  );
}

export function GiftChooser(props: Props) {
  const { action, senderFirstName, recipientName, message, occasionName, budgeted, mains, extras: extraItems, askAddress, cities, minDate, maxDate, initial, startAt } = props;
  const [state, formAction, pending] = useActionState<GiftFormState, FormData>(action, undefined);
  const [step, setStep] = useState<"welcome" | "choose" | "details">(startAt ?? "welcome");
  const [main, setMain] = useState<string | undefined>(initial?.main);
  const [extras, setExtras] = useState<string[]>(initial?.extras ?? []);
  const [notice, setNotice] = useState("");
  const groups = useMemo(() => Array.from(new Set(mains.map((m) => m.group))), [mains]);
  const [group, setGroup] = useState<ChoiceItem["group"] | "all">("all");

  const mainItem = mains.find((m) => m.slug === main);
  const extraPetals = extras.reduce((n, s) => n + (extraItems.find((e) => e.slug === s)?.petals ?? 0), 0);
  const used = (mainItem?.petals ?? 0) + extraPetals;
  const visibleMains = group === "all" ? mains : mains.filter((m) => m.group === group);

  function pickMain(item: ChoiceItem) {
    setNotice("");
    if (budgeted && (item.petals ?? 0) + extraPetals > PETALS) {
      setExtras([]);
      setNotice("We removed your extras so this one fits.");
    }
    setMain(item.slug);
  }

  function toggleExtra(item: ChoiceItem) {
    setNotice("");
    setExtras((cur) => (cur.includes(item.slug) ? cur.filter((s) => s !== item.slug) : [...cur, item.slug]));
  }

  function extraFits(item: ChoiceItem) {
    if (extras.includes(item.slug)) return true;
    if (extras.length >= MAX_EXTRAS) return false;
    if (!budgeted) return true;
    return used + (item.petals ?? 0) <= PETALS;
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="main" value={main ?? ""} />
      {extras.map((e) => (
        <input key={e} type="hidden" name="extras" value={e} />
      ))}

      {step === "welcome" && (
        <section className="container-page max-w-xl py-10 text-center sm:py-16">
          <p className="text-sm font-semibold text-muted">{occasionName ?? "A gift for you"}</p>
          <h1 className="mt-2 text-[2.3rem] leading-[1.05] sm:text-[3rem]">
            {recipientName}, {senderFirstName} would like to send you flowers
          </h1>
          <div className="gift-tag mx-auto mt-8 max-w-md p-6 text-left">
            <p className="hand text-[1.35rem] leading-snug">{message}</p>
            <p className="hand mt-3 text-right text-lg">{senderFirstName}</p>
          </div>
          <ul className="mx-auto mt-8 max-w-sm space-y-3 text-left text-[0.95rem]">
            <li className="flex gap-3"><Icon name="flower" className="size-5 shrink-0 text-protea" />Choose the flowers you&rsquo;d love. You won&rsquo;t see any prices.</li>
            {budgeted && <li className="flex gap-3"><Icon name="leaf" className="size-5 shrink-0 text-protea" />Your gift allowance is ten petals. Everything you see fits.</li>}
            <li className="flex gap-3"><Icon name="truck" className="size-5 shrink-0 text-protea" />We arrange it fresh in our studio and deliver it to you.</li>
          </ul>
          <button type="button" className="btn btn-primary mt-8 min-w-56 text-base" onClick={() => setStep("choose")}>
            Start choosing
          </button>
        </section>
      )}

      {step === "choose" && (
        <section className="pb-32">
          <div className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
            <div className="container-page flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
              <div>
                <h1 className="font-sans text-lg font-bold">Choose your gift</h1>
                <p className="text-sm text-muted">One main gift{extraItems.length ? `, plus up to ${MAX_EXTRAS} extras` : ""}.</p>
              </div>
              {budgeted && (
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold">Allowance</span>
                  <PetalMeter used={used} />
                </div>
              )}
            </div>
            {groups.length > 1 && (
              <div className="container-page scroll-row pb-3" role="group" aria-label="Show">
                <button type="button" className="chip" aria-pressed={group === "all"} onClick={() => setGroup("all")}>Everything</button>
                {groups.map((g) => (
                  <button key={g} type="button" className="chip" aria-pressed={group === g} onClick={() => setGroup(g)}>{GROUP_LABELS[g]}</button>
                ))}
              </div>
            )}
          </div>

          <div className="container-page mt-6">
            {notice && <p role="status" className="mb-4 rounded-xl bg-pollen-tint px-4 py-2.5 text-sm">{notice}</p>}
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {visibleMains.map((item) => (
                <ChoiceCard key={item.slug} item={item} selected={main === item.slug} budgeted={budgeted} onClick={() => pickMain(item)} />
              ))}
            </div>

            {extraItems.length > 0 && (
              <div className="mt-12">
                <h2 className="text-[1.6rem]">Add a little extra</h2>
                <p className="mt-1 text-sm text-muted">Optional. Choose up to {MAX_EXTRAS}.</p>
                <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                  {extraItems.map((item) => {
                    const fits = extraFits(item);
                    return (
                      <ChoiceCard
                        key={item.slug}
                        item={item}
                        compact
                        selected={extras.includes(item.slug)}
                        disabled={!fits}
                        disabledReason={extras.length >= MAX_EXTRAS ? `You've chosen ${MAX_EXTRAS}` : "Doesn't fit your allowance"}
                        budgeted={budgeted}
                        onClick={() => toggleExtra(item)}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
            <div className="container-page flex items-center justify-between gap-4 py-3">
              <p className="min-w-0 truncate text-sm">
                {mainItem ? (
                  <>
                    <span className="font-semibold">{mainItem.name}</span>
                    {extras.length > 0 && <span className="text-muted"> + {extras.length} extra{extras.length > 1 ? "s" : ""}</span>}
                  </>
                ) : (
                  <span className="text-muted">Tap a gift to choose it</span>
                )}
              </p>
              <button type="button" className="btn btn-primary shrink-0" disabled={!mainItem} onClick={() => { setStep("details"); window.scrollTo({ top: 0 }); }}>
                Continue
              </button>
            </div>
          </div>
        </section>
      )}

      {step === "details" && mainItem && (
        <section className="container-page max-w-2xl py-8">
          <button type="button" onClick={() => setStep("choose")} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
            <Icon name="chevronLeft" className="size-4" />
            Change my choice
          </button>
          <h1 className="mt-3 text-[2rem] sm:text-[2.4rem]">Almost done</h1>

          <div className="mt-5 flex items-center gap-4 rounded-2xl bg-white p-4">
            <div className="size-20 shrink-0 overflow-hidden rounded-xl" style={{ background: artTint(parseArt(mainItem.art)) }}>
              <FlowerArt art={mainItem.art} seed={mainItem.slug} image={mainItem.image} className="size-full p-1" />
            </div>
            <div>
              <p className="font-semibold">{mainItem.name}</p>
              {extras.length > 0 && <p className="text-sm text-muted">With {extras.map((s) => extraItems.find((e) => e.slug === s)?.name).join(" and ")}</p>}
            </div>
          </div>

          {askAddress && (
            <fieldset className="mt-6 rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
              <legend className="sr-only">Delivery details</legend>
              <h2 className="font-sans text-lg font-bold">Where should we deliver?</h2>
              <p className="mt-1 text-sm text-muted">Only {senderFirstName} and our delivery team will see this.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="phone" className="label">Your phone number</label>
                  <input id="phone" name="phone" type="tel" autoComplete="tel" required className="field" />
                </div>
                <div>
                  <label htmlFor="addressType" className="label">Deliver to my</label>
                  <select id="addressType" name="addressType" className="field" defaultValue="home">
                    {Object.entries(ADDRESS_TYPES).filter(([id]) => id !== "service").map(([id, label]) => (
                      <option key={id} value={id}>{label}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="addressLine" className="label">Street address</label>
                  <input id="addressLine" name="addressLine" autoComplete="street-address" required className="field" />
                </div>
                <div>
                  <label htmlFor="suburb" className="label">Suburb</label>
                  <input id="suburb" name="suburb" autoComplete="address-level3" required className="field" />
                </div>
                <div>
                  <label htmlFor="city" className="label">City</label>
                  <select id="city" name="city" className="field" defaultValue="johannesburg">
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="postalCode" className="label">Postal code <span className="font-normal text-muted">(optional)</span></label>
                  <input id="postalCode" name="postalCode" inputMode="numeric" autoComplete="postal-code" className="field" />
                </div>
                <div>
                  <label htmlFor="preferredDate" className="label">Best day for delivery <span className="font-normal text-muted">(optional)</span></label>
                  <input id="preferredDate" name="preferredDate" type="date" min={minDate} max={maxDate} className="field" />
                </div>
              </div>
            </fieldset>
          )}

          <fieldset className="mt-6 rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
            <legend className="sr-only">About you</legend>
            <h2 className="font-sans text-lg font-bold">Colours you love</h2>
            <p className="mt-1 text-sm text-muted">Optional. It helps {senderFirstName} get it right next time.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(COLOURS).map(([name, hex]) => (
                <label key={name} className="chip cursor-pointer capitalize has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white">
                  <input type="checkbox" name="likedColours" value={name} className="sr-only" />
                  <span className="size-3.5 rounded-full ring-1 ring-black/10" style={{ background: hex }} aria-hidden="true" />
                  {name}
                </label>
              ))}
            </div>

            <label htmlFor="note" className="label mt-6">A note for {senderFirstName} <span className="font-normal text-muted">(optional)</span></label>
            <textarea id="note" name="note" rows={3} maxLength={300} className="field hand text-lg leading-snug" placeholder="Thank you! These are perfect." />
          </fieldset>

          {state?.error && <p role="alert" className="mt-5 rounded-xl bg-protea-tint px-4 py-3 text-sm font-medium text-protea-deep">{state.error}</p>}

          <button type="submit" className="btn btn-primary mt-6 w-full text-base" disabled={pending}>
            {pending ? "Sending…" : `Send my choice to ${senderFirstName}`}
          </button>
          <p className="mt-3 text-center text-sm text-muted">{senderFirstName} will confirm and arrange delivery.</p>
        </section>
      )}
    </form>
  );
}

function ChoiceCard({
  item, selected, onClick, budgeted, compact, disabled, disabledReason,
}: {
  item: ChoiceItem; selected: boolean; onClick: () => void; budgeted: boolean; compact?: boolean; disabled?: boolean; disabledReason?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`group relative flex flex-col rounded-[var(--radius-card)] bg-white p-2 text-left transition-shadow ${selected ? "ring-[3px] ring-ink" : "hover:ring-2 hover:ring-line"} disabled:cursor-not-allowed disabled:opacity-45`}
    >
      <span className="relative block aspect-square overflow-hidden rounded-2xl" style={{ background: compact ? "#f3f5f0" : artTint(parseArt(item.art)) }}>
        <FlowerArt art={item.art} seed={item.slug} image={item.image} className={`size-full ${compact ? "p-2" : "p-[6%]"}`} />
        {selected && (
          <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-ink text-white">
            <Icon name="check" className="size-4" strokeWidth={3} />
          </span>
        )}
        {item.inSeason && !compact && <span className="absolute left-2 top-2 rounded-full bg-pollen px-2 py-0.5 text-[0.7rem] font-bold">In season</span>}
      </span>
      <span className={`mt-2 block px-1 font-semibold leading-snug ${compact ? "text-sm" : ""}`}>{item.name}</span>
      {!compact && <span className="mt-0.5 line-clamp-2 block px-1 text-sm text-muted">{item.description}</span>}
      <span className="mt-auto flex items-center gap-2 px-1 pb-1 pt-2">
        {disabled ? (
          <span className="text-xs font-medium text-muted">{disabledReason}</span>
        ) : budgeted && item.petals ? (
          <>
            <PetalMeter used={item.petals} total={item.petals} size="sm" />
            <span className="text-xs text-muted">{item.petals} {item.petals === 1 ? "petal" : "petals"}</span>
          </>
        ) : null}
      </span>
    </button>
  );
}
