"use client";

import Link from "next/link";
import { startTransition, useEffect, useState, ViewTransition } from "react";
import { artTint, parseArt } from "@/lib/art";
import { rand } from "@/lib/format";
import { photoAt, photoSrcSet } from "@/lib/images";
import { FlowerArt } from "./FlowerArt";
import { Icon } from "./Icon";
import { photoName } from "./ProductCard";
import { Segmented } from "./Segmented";

const PHONE = "(max-width: 639px)";
const PORTRAIT = 4 / 5;
const WIDE = 16 / 10;
const WIDE_SIZES = "(min-width: 1080px) 64rem, 100vw";

export type Mood = {
  label: string;
  occasionSlug: string;
  occasionName: string;
  tagline: string;
  fromPrice: number;
  product: { slug: string; name: string; art: string; image: string | null };
};

/**
 * The home page's opening: one question, a segmented control of feelings and
 * one large photograph. Choosing a feeling dissolves to its bouquet; tapping the
 * photograph opens that bouquet, and the photo flies into place.
 */
export function MoodHero({ moods }: { moods: Mood[] }) {
  const [index, setIndex] = useState(0);
  const mood = moods[index];
  const recipe = parseArt(mood.product.art);

  // Fetch the other bouquets once the page is idle, so switching never waits on the network.
  useEffect(() => {
    const phone = window.matchMedia(PHONE).matches;
    const warm = () =>
      moods.forEach((m) => {
        if (!m.product.image) return;
        const img = new Image();
        img.srcset = photoSrcSet(m.product.image, phone ? PORTRAIT : WIDE) ?? "";
        img.sizes = phone ? "100vw" : WIDE_SIZES;
        img.src = m.product.image;
      });
    // Safari has no requestIdleCallback; a short delay does the same job there.
    const idle = typeof window.requestIdleCallback === "function";
    const id = idle ? window.requestIdleCallback(warm) : setTimeout(warm, 1200);
    return () => (idle ? window.cancelIdleCallback(id as number) : clearTimeout(id));
  }, [moods]);

  const choose = (i: number) => startTransition(() => setIndex(i));
  const giftsLabel = mood.occasionName.toLowerCase().startsWith("will") ? "proposal" : mood.occasionName.toLowerCase();

  return (
    <section className="pt-12 sm:pt-20" aria-labelledby="hero-title">
      <div className="container-page text-center">
        <h1 id="hero-title" className="mx-auto max-w-4xl text-[clamp(2.75rem,9vw,5.75rem)] leading-[1.02]">
          What do you want to say?
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[1.1875rem] leading-relaxed text-ink-soft sm:text-[1.3125rem]">
          Pick a feeling. We&rsquo;ll show you how to say it in flowers, hand-tied in our studio and delivered today if you order by 2pm.
        </p>
      </div>

      <div className="mt-9 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Segmented label="Choose a feeling" options={moods.map((m) => m.label)} value={index} onChange={choose} />
      </div>

      <div className="container-page mt-8">
        <Link
          href={`/shop/${mood.product.slug}`}
          transitionTypes={["zoom"]}
          data-photo={mood.product.image ?? undefined}
          className="press group relative mx-auto block max-w-5xl"
          aria-label={`${mood.product.name}, view this bouquet`}
        >
          <ViewTransition key={mood.product.slug} name={photoName(mood.product.slug)} share="morph" enter="swap" exit="swap" default="none">
            <div className="aspect-[4/5] overflow-hidden rounded-[1.75rem] sm:aspect-[16/10] sm:rounded-[2.25rem]" style={{ background: artTint(recipe) }}>
              {mood.product.image ? (
                <picture>
                  <source media={PHONE} srcSet={photoSrcSet(mood.product.image, PORTRAIT)} sizes="100vw" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoAt(mood.product.image, 1200, 750)}
                    srcSet={photoSrcSet(mood.product.image, WIDE)}
                    sizes={WIDE_SIZES}
                    alt={mood.product.name}
                    fetchPriority={index === 0 ? "high" : undefined}
                    className="size-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-ios)] group-hover:scale-[1.02]"
                  />
                </picture>
              ) : (
                <FlowerArt art={recipe} seed={mood.product.slug} animate className="mx-auto aspect-square h-full p-[6%]" />
              )}
            </div>
          </ViewTransition>
        </Link>

        <ViewTransition key={mood.occasionSlug} enter="fade" exit="fade" default="none">
          <div className="mx-auto mt-6 flex max-w-5xl flex-col gap-5 sm:flex-row sm:items-end sm:justify-between" aria-live="polite">
            <div className="max-w-xl">
              <p className="text-[0.9375rem] text-muted">
                {mood.occasionName}, shown with {mood.product.name}
              </p>
              <p className="mt-1 text-[1.3125rem] font-semibold leading-snug tracking-[-0.02em]">{mood.tagline}</p>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <span className="text-[0.9375rem] text-muted">From {rand(mood.fromPrice)}</span>
              <Link href={`/occasions/${mood.occasionSlug}`} transitionTypes={["push"]} className="btn btn-primary">
                See {giftsLabel} gifts
              </Link>
            </div>
          </div>
        </ViewTransition>

        <p className="mx-auto mt-8 max-w-5xl text-center sm:text-left">
          <Link href="/let-them-choose" transitionTypes={["push"]} className="link inline-flex items-center gap-1.5 text-[0.9375rem]">
            <Icon name="link" className="size-4" />
            Not sure what they&rsquo;d like? Let them choose.
          </Link>
        </p>
      </div>
    </section>
  );
}
