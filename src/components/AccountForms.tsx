"use client";

import { useActionState, useEffect, useRef } from "react";
import { addRecipient, addReminder, type AccountFormState } from "@/app/actions/account";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function useResetOnSuccess(state: AccountFormState) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return ref;
}

export function AddRecipientForm({ cities }: { cities: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<AccountFormState, FormData>(addRecipient, undefined);
  const ref = useResetOnSuccess(state);
  return (
    <details className="rounded-[var(--radius-card)] bg-white p-5">
      <summary className="cursor-pointer font-semibold">Add someone</summary>
      <form ref={ref} action={action} className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="r-name" className="label">Name</label>
          <input id="r-name" name="name" required className="field" />
        </div>
        <div>
          <label htmlFor="r-rel" className="label">Relationship <span className="font-normal text-muted">(optional)</span></label>
          <input id="r-rel" name="relationship" className="field" placeholder="Mom, partner, colleague…" />
        </div>
        <div>
          <label htmlFor="r-phone" className="label">Phone <span className="font-normal text-muted">(optional)</span></label>
          <input id="r-phone" name="phone" type="tel" className="field" />
        </div>
        <div>
          <label htmlFor="r-city" className="label">City</label>
          <select id="r-city" name="city" className="field" defaultValue="">
            <option value="">Not sure yet</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="r-address" className="label">Street address <span className="font-normal text-muted">(optional)</span></label>
          <input id="r-address" name="addressLine" className="field" />
        </div>
        <div>
          <label htmlFor="r-suburb" className="label">Suburb</label>
          <input id="r-suburb" name="suburb" className="field" />
        </div>
        <div>
          <label htmlFor="r-postal" className="label">Postal code</label>
          <input id="r-postal" name="postalCode" inputMode="numeric" className="field" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="r-notes" className="label">Notes <span className="font-normal text-muted">(optional)</span></label>
          <input id="r-notes" name="notes" className="field" placeholder="Allergic to lilies, loves anything yellow…" />
        </div>
        {state?.error && <p role="alert" className="text-sm font-medium text-protea-deep sm:col-span-2">{state.error}</p>}
        {state?.ok && <p role="status" className="text-sm font-medium text-leaf sm:col-span-2">Saved.</p>}
        <div className="sm:col-span-2">
          <button type="submit" className="btn btn-ink" disabled={pending}>Save</button>
        </div>
      </form>
    </details>
  );
}

export function AddReminderForm({
  recipients,
  occasionGroups,
}: {
  recipients: { id: string; name: string }[];
  occasionGroups: { label: string; options: { value: string; label: string }[] }[];
}) {
  const [state, action, pending] = useActionState<AccountFormState, FormData>(addReminder, undefined);
  const ref = useResetOnSuccess(state);
  return (
    <details className="rounded-[var(--radius-card)] bg-white p-5" open={recipients.length > 0 ? undefined : true}>
      <summary className="cursor-pointer font-semibold">Add a date</summary>
      <form ref={ref} action={action} className="mt-4 space-y-4">
        <div>
          <label htmlFor="m-label" className="label">What&rsquo;s the date?</label>
          <input id="m-label" name="label" required className="field" placeholder="Mom's birthday" />
        </div>
        <div className="grid grid-cols-[1fr_6rem] gap-3">
          <div>
            <label htmlFor="m-month" className="label">Month</label>
            <select id="m-month" name="month" className="field" defaultValue="1">
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="m-day" className="label">Day</label>
            <input id="m-day" name="day" type="number" min={1} max={31} required className="field" />
          </div>
        </div>
        {recipients.length > 0 && (
          <div>
            <label htmlFor="m-who" className="label">For <span className="font-normal text-muted">(optional)</span></label>
            <select id="m-who" name="recipientId" className="field" defaultValue="">
              <option value="">No one in particular</option>
              {recipients.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="m-occasion" className="label">Occasion <span className="font-normal text-muted">(for gift ideas)</span></label>
          <select id="m-occasion" name="occasionSlug" className="field" defaultValue="">
            <option value="">None</option>
            {occasionGroups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.options.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        {state?.error && <p role="alert" className="text-sm font-medium text-protea-deep">{state.error}</p>}
        {state?.ok && <p role="status" className="text-sm font-medium text-leaf">Saved. We&rsquo;ll remind you.</p>}
        <button type="submit" className="btn btn-ink" disabled={pending}>Save date</button>
      </form>
    </details>
  );
}
