"use client";

import { useLayoutEffect, useRef, useState } from "react";

/**
 * An iOS-style segmented control. The white pill slides beneath the labels to
 * the chosen option with a soft spring. Arrow keys move between options.
 */
export function Segmented({ label, options, value, onChange }: { label: string; options: string[]; value: number; onChange: (i: number) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = track.current?.children[value + 1] as HTMLElement | undefined; // child 0 is the pill
      if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    return () => ro.disconnect();
  }, [value]);

  // Keep the chosen option in view when the control scrolls sideways on a phone.
  // Only the control's own scroller moves; the page never jumps.
  useLayoutEffect(() => {
    const el = track.current?.children[value + 1] as HTMLElement | undefined;
    const scroller = track.current?.parentElement;
    if (!el || !scroller || scroller.scrollWidth <= scroller.clientWidth) return;
    const left = el.offsetLeft + track.current!.offsetLeft;
    const right = left + el.offsetWidth;
    const pad = 24;
    if (left - pad < scroller.scrollLeft) scroller.scrollTo({ left: left - pad, behavior: "smooth" });
    else if (right + pad > scroller.scrollLeft + scroller.clientWidth) scroller.scrollTo({ left: right + pad - scroller.clientWidth, behavior: "smooth" });
  }, [value]);

  return (
    <div ref={track} role="radiogroup" aria-label={label} className="relative mx-auto flex w-max gap-0.5 rounded-full bg-black/[0.055] p-1">
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-0 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.04)] transition-[translate,width] duration-500 ease-[var(--ease-spring)] motion-reduce:transition-none"
        style={pill ? { translate: `${pill.x}px 0`, width: pill.w } : { opacity: 0 }}
      />
      {options.map((o, i) => {
        const active = i === value;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(i)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              e.preventDefault();
              const next = (i + (e.key === "ArrowRight" ? 1 : options.length - 1)) % options.length;
              onChange(next);
              (track.current?.children[next + 1] as HTMLElement | undefined)?.focus();
            }}
            className={`relative h-9 rounded-full px-4 text-[0.9375rem] font-medium transition-colors duration-300 ${active ? "text-ink" : "text-ink/60 hover:text-ink"}`}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}
