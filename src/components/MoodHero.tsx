"use client";

import Link from "next/link";
import { useState } from "react";
import { artTint, parseArt } from "@/lib/art";
import { rand } from "@/lib/format";
import { FlowerArt } from "./FlowerArt";
import { Icon } from "./Icon";

export type Mood = {
  label: string;
  occasionSlug: string;
  occasionName: string;
  tagline: string;
  fromPrice: number;
  product: { slug: string; name: string; art: string };
};

export function MoodHero({ moods }: { moods: Mood[] }) {
  const [index, setIndex] = useState(0);
  const mood = moods[index];
  const recipe = parseArt(mood.product.art);
  const tint = artTint(recipe);

  return (
    <section className="relative overflow-hidden transition-colors duration-500" style={{ background: tint }}>
      <div className="container-page grid items-center gap-6 py-8 md:grid-cols-[1.05fr_1fr] md:gap-10 md:py-14">
        <div className="order-2 md:order-1">
          <h1 className="text-[2.6rem] leading-[1.02] sm:text-[3.4rem] lg:text-[4.1rem]">What do you want to say?</h1>
          <p className="mt-4 max-w-md text-[1.05rem] text-ink/80">
            Pick a feeling and we&rsquo;ll show you how to say it in flowers, hand-tied in our studio and delivered today if you order by 2pm.
          </p>

          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Choose a feeling">
            {moods.map((m, i) => (
              <button
                key={m.occasionSlug}
                type="button"
                className="chip"
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-white/75 p-4 backdrop-blur-sm sm:p-5" aria-live="polite">
            <p className="text-sm font-semibold text-muted">{mood.occasionName}</p>
            <p className="mt-1 text-lg font-semibold leading-snug">{mood.tagline}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link href={`/occasions/${mood.occasionSlug}`} className="btn btn-primary">
                See {mood.occasionName.toLowerCase().startsWith("will") ? "proposal" : mood.occasionName.toLowerCase()} gifts
              </Link>
              <span className="text-sm text-muted">Packages from {rand(mood.fromPrice)}</span>
            </div>
          </div>

          <Link href="/let-them-choose" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-protea decoration-2 underline-offset-4">
            <Icon name="link" className="size-4" />
            Not sure what they&rsquo;d like? Send a link and let them choose.
          </Link>
        </div>

        <div className="order-1 mx-auto w-full max-w-[14rem] sm:max-w-sm md:order-2 md:max-w-none">
          <Link href={`/shop/${mood.product.slug}`} className="block" aria-label={`${mood.product.name}, view product`}>
            <FlowerArt key={mood.product.slug} art={recipe} seed={mood.product.slug} animate className="aspect-square w-full drop-shadow-[0_18px_24px_rgba(29,58,47,0.18)]" />
          </Link>
          <p className="mt-1 text-center text-sm font-medium text-ink/70">{mood.product.name}</p>
        </div>
      </div>
    </section>
  );
}
