"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SAME_DAY_CUTOFF_HOUR, saNow } from "@/lib/delivery";

function message(): string {
  const now = saNow();
  if (now.weekday === 0) return "We deliver Monday to Saturday. Order today for Monday.";
  const minutesLeft = SAME_DAY_CUTOFF_HOUR * 60 - (now.hour * 60 + now.minute);
  if (minutesLeft > 0) {
    const h = Math.floor(minutesLeft / 60);
    const m = minutesLeft % 60;
    const left = h > 0 ? `${h}h ${m}m` : `${m} minutes`;
    return `Order in the next ${left} for same-day delivery in Joburg, Pretoria, Cape Town and Durban.`;
  }
  return "Same-day cut-off has passed. Order now for next-day delivery.";
}

/** A quiet ribbon above the bar. It scrolls away with the page. */
export function DeliveryStrip() {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    setText(message());
    const t = setInterval(() => setText(message()), 30_000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="bg-white text-[0.8125rem] text-ink-soft">
      <div className="container-page flex min-h-9 items-center justify-center gap-2 py-2 text-center">
        <span aria-live="polite">{text ?? "Same-day delivery in Joburg, Pretoria, Cape Town and Durban when you order by 2pm."}</span>
        <Link href="/delivery" className="link hidden shrink-0 sm:inline">
          Delivery options
        </Link>
      </div>
    </div>
  );
}
