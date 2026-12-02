"use client";

import { startTransition, useActionState, useState } from "react";
import { updateProduct, type ProductFormState } from "@/app/actions/admin";
import { ProductArt } from "@/components/ProductCard";

type Editable = {
  id: string;
  slug: string;
  name: string;
  art: string;
  price: number;
  shortDescription: string;
  description: string;
  image: string | null;
  active: boolean;
  bestseller: boolean;
  seasons: string[];
};

type SeasonOption = { id: string; name: string; months: string };

export function ProductForm({ product, seasons }: { product: Editable; seasons: SeasonOption[] }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(updateProduct, undefined);
  const [image, setImage] = useState(product.image ?? "");
  const [dirty, setDirty] = useState(false);
  const previewImage = /^(https?:\/\/|\/(?!\/))/.test(image.trim()) ? image.trim() : null;

  return (
    <form
      // Submitting through onSubmit keeps what was typed if the server rejects it
      // (a plain form action resets the fields).
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setDirty(false);
        startTransition(() => action(data));
      }}
      onChange={() => setDirty(true)}
      className="grid items-start gap-6 lg:grid-cols-[1fr_18rem]"
    >
      <input type="hidden" name="id" value={product.id} />
      <div className="space-y-5 rounded-[var(--radius-card)] bg-white p-5 sm:p-6">
        <div className="max-w-[12rem]">
          <label htmlFor="p-price" className="label">Price</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-semibold text-muted">R</span>
            <input id="p-price" name="price" inputMode="numeric" pattern="[0-9 ]*" required defaultValue={product.price} className="field pl-8 text-lg font-semibold" />
          </div>
          <p className="hint">Whole rand, VAT included.</p>
        </div>

        <div>
          <label htmlFor="p-short" className="label">Short description</label>
          <input id="p-short" name="shortDescription" required maxLength={160} defaultValue={product.shortDescription} className="field" />
          <p className="hint">Shown under the name on product cards.</p>
        </div>

        <div>
          <label htmlFor="p-desc" className="label">Description</label>
          <textarea id="p-desc" name="description" required rows={5} maxLength={2000} defaultValue={product.description} className="field leading-relaxed" />
        </div>

        <div>
          <label htmlFor="p-image" className="label">Photo address <span className="font-normal text-muted">(optional)</span></label>
          <input
            id="p-image"
            name="image"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder="https://…"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="field"
          />
          <p className="hint">Paste a link to a photo. Leave it empty to use the illustration.</p>
        </div>

        <fieldset>
          <legend className="label">In the shop</legend>
          <div className="flex flex-wrap gap-2">
            <label className="chip min-h-11 cursor-pointer has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white">
              <input type="checkbox" name="active" defaultChecked={product.active} className="size-4 accent-protea" />
              Show in the shop
            </label>
            <label className="chip min-h-11 cursor-pointer has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white">
              <input type="checkbox" name="bestseller" defaultChecked={product.bestseller} className="size-4 accent-protea" />
              Bestseller badge
            </label>
          </div>
          <p className="hint">Hidden products drop out of the shop, suggestions and choice links. Packages that include them aren&rsquo;t changed.</p>
        </fieldset>

        <fieldset>
          <legend className="label">In season</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {seasons.map((s) => (
              <label key={s.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-line px-3.5 py-2 has-[:checked]:border-ink has-[:checked]:bg-sage">
                <input type="checkbox" name="seasons" value={s.id} defaultChecked={product.seasons.includes(s.id)} className="size-4 accent-protea" />
                <span>
                  <span className="font-semibold">{s.name}</span> <span className="text-sm text-muted">{s.months}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="hint">Leave all unticked if it&rsquo;s available all year. Ticked seasons get the &ldquo;In season&rdquo; badge and appear on the seasonal guide.</p>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? "Saving…" : "Save changes"}
          </button>
          <div aria-live="polite" className="text-sm font-medium">
            {state?.error && !pending && <p role="alert" className="text-protea-deep">{state.error}</p>}
            {state?.ok && !pending && !dirty && <p className="text-leaf">Saved. The shop is updated.</p>}
          </div>
        </div>
      </div>

      <aside className="rounded-[var(--radius-card)] bg-white p-4 lg:sticky lg:top-28">
        <p className="label">Preview</p>
        <ProductArt product={{ slug: product.slug, art: product.art, name: product.name, image: previewImage }} className="aspect-square rounded-xl" />
        <p className="mt-2 text-xs text-muted">{previewImage ? "Showing the photo." : "Showing the illustration."}</p>
      </aside>
    </form>
  );
}
