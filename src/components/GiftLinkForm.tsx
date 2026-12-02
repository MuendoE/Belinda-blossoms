"use client";

import { useActionState, useState } from "react";
import { createGiftLink, type GiftFormState } from "@/app/actions/giftLinks";
import { GIFT_LINK_GROUPS } from "@/lib/catalog";
import { BUDGETS } from "@/lib/giftLinks";

type Props = {
  senderFirstName: string;
  recipients: { id: string; name: string; relationship: string | null }[];
  occasionGroups: { label: string; options: { value: string; label: string }[] }[];
  defaults: { occasion?: string; recipientId?: string };
};

export function GiftLinkForm({ senderFirstName, recipients, occasionGroups, defaults }: Props) {
  const [state, action, pending] = useActionState<GiftFormState, FormData>(createGiftLink, undefined);
  const initialRecipient = recipients.find((r) => r.id === defaults.recipientId);
  const [recipientId, setRecipientId] = useState(initialRecipient?.id ?? "");
  const [name, setName] = useState(initialRecipient?.name ?? "");
  const [message, setMessage] = useState("");
  const [budget, setBudget] = useState("800");
  const [askAddress, setAskAddress] = useState(true);

  const displayName = (name || "Your recipient").split(" ")[0];

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
      <div className="space-y-6">
        <fieldset className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
          <legend className="sr-only">Recipient</legend>
          <h2 className="font-sans text-lg font-bold">Who&rsquo;s it for?</h2>
          {recipients.length > 0 && (
            <div className="mt-4">
              <label htmlFor="recipientId" className="label">Saved recipients</label>
              <select
                id="recipientId"
                name="recipientId"
                className="field"
                value={recipientId}
                onChange={(e) => {
                  setRecipientId(e.target.value);
                  setName(recipients.find((r) => r.id === e.target.value)?.name ?? "");
                }}
              >
                <option value="">Someone new</option>
                {recipients.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                    {r.relationship ? ` (${r.relationship})` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="recipientName" className="label">Their name</label>
              <input id="recipientName" name="recipientName" className="field" required value={name} onChange={(e) => setName(e.target.value)} readOnly={Boolean(recipientId)} />
            </div>
            {!recipientId && (
              <div>
                <label htmlFor="relationship" className="label">They are your <span className="font-normal text-muted">(optional)</span></label>
                <input id="relationship" name="relationship" className="field" placeholder="Partner, friend, colleague…" list="relationships" />
                <datalist id="relationships">
                  {["Partner", "Mom", "Dad", "Friend", "Colleague", "Teacher", "Sister", "Brother", "Grandparent", "Client"].map((r) => (
                    <option key={r} value={r} />
                  ))}
                </datalist>
              </div>
            )}
          </div>
          <div className="mt-4">
            <label htmlFor="occasion" className="label">Occasion <span className="font-normal text-muted">(optional)</span></label>
            <select id="occasion" name="occasion" className="field" defaultValue={defaults.occasion ?? ""}>
              <option value="">Just because</option>
              {occasionGroups.map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.options.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </fieldset>

        <fieldset className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
          <legend className="sr-only">Budget</legend>
          <h2 className="font-sans text-lg font-bold">Your budget</h2>
          <p className="mt-1 text-sm text-muted">They only see gifts that fit. The amount stays private.</p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {BUDGETS.map((b) => (
              <label key={b.value} className={`flex cursor-pointer flex-col rounded-2xl border-2 p-3 ${budget === b.value ? "border-ink bg-sage/50" : "border-line"}`}>
                <input type="radio" name="budget" value={b.value} checked={budget === b.value} onChange={() => setBudget(b.value)} className="sr-only" />
                <span className="font-semibold">{b.label}</span>
                <span className="text-xs text-muted">{b.note}</span>
              </label>
            ))}
          </div>

          <h3 className="mt-6 font-sans font-bold">What can they choose from?</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.entries(GIFT_LINK_GROUPS).map(([id, g]) => (
              <label key={id} className="chip cursor-pointer has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white">
                <input type="checkbox" name="groups" value={id} defaultChecked={id === "flowers" || id === "extras"} className="sr-only" />
                {g.label}
              </label>
            ))}
          </div>
          <p className="hint">They choose one main gift, plus up to two little extras if you include them.</p>
        </fieldset>

        <fieldset className="rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
          <legend className="sr-only">Message and settings</legend>
          <h2 className="font-sans text-lg font-bold">Your message</h2>
          <label htmlFor="message" className="sr-only">Message to {displayName}</label>
          <textarea
            id="message"
            name="message"
            rows={3}
            maxLength={400}
            className="field hand mt-3 text-lg leading-snug"
            placeholder={name ? `Happy birthday, ${displayName}! Pick whatever makes you smile.` : "Pick whatever makes you smile. It's on me."}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div className="mt-5 space-y-4">
            <label className="flex items-start gap-3">
              <input type="checkbox" name="askAddress" checked={askAddress} onChange={(e) => setAskAddress(e.target.checked)} className="mt-1 size-4 accent-[var(--color-ink)]" />
              <span>
                <span className="font-semibold">Ask for their delivery address</span>
                <span className="block text-sm text-muted">Turn this off to keep the delivery a surprise. You&rsquo;ll add the address at checkout.</span>
              </span>
            </label>
            <div className="max-w-xs">
              <label htmlFor="expiresIn" className="label">Link expires after</label>
              <select id="expiresIn" name="expiresIn" defaultValue="7" className="field">
                <option value="3">3 days</option>
                <option value="7">7 days</option>
                <option value="14">14 days</option>
              </select>
            </div>
          </div>
        </fieldset>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-32">
        <div className="gift-tag p-5">
          <p className="text-sm font-semibold text-muted">Preview</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-xl leading-tight">
            {displayName}, {senderFirstName} would like to send you flowers
          </p>
          <p className="hand mt-3 text-lg leading-snug">
            {message || `I'd love to send you some flowers. Choose the ones you like best.`}
          </p>
          <p className="hand mt-1 text-right">{senderFirstName}</p>
          <p className="mt-4 border-t border-dashed border-kraft pt-3 text-sm text-muted">
            {askAddress ? "They'll choose, then add their address and a preferred date." : "They'll choose. You'll add the delivery address."}
          </p>
        </div>
        {state?.error && (
          <p role="alert" className="rounded-xl bg-protea-tint px-4 py-3 text-sm font-medium text-protea-deep">{state.error}</p>
        )}
        <button type="submit" className="btn btn-primary w-full text-base" disabled={pending}>
          {pending ? "Creating your link…" : "Create the link"}
        </button>
        <p className="text-center text-xs text-muted">Nothing is charged until you approve their choice.</p>
      </aside>
    </form>
  );
}
