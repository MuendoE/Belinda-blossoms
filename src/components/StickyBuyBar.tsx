"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";

/**
 * A slim bar that rises from the bottom once the page's own "Add to cart"
 * button has scrolled out of view, so it's always one tap away.
 * Its button submits the page's form by id.
 */
export function StickyBuyBar({ name, price, formId, watchId }: { name: string; price: string; formId: string; watchId: string }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const target = document.getElementById(watchId);
    if (!target) return;
    const io = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    io.observe(target);
    return () => io.disconnect();
  }, [watchId]);

  return (
    <div
      className={`buy-bar glass fixed inset-x-0 bottom-[calc(3.4rem+env(safe-area-inset-bottom))] z-30 border-t border-black/[0.07] transition-[translate,opacity] duration-500 ease-[var(--ease-ios)] lg:bottom-0 ${shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"}`}
      inert={!shown}
      // Only a visible bar holds still during page transitions; a hidden one stays out of the snapshot.
      style={shown ? { viewTransitionName: "buy-bar" } : undefined}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate font-semibold tracking-[-0.015em]">{name}</p>
          <p className="text-[0.875rem] text-muted">{price}</p>
        </div>
        <button type="submit" form={formId} className="btn btn-primary shrink-0">
          <Icon name="bag" className="size-[1.15rem]" />
          Add to cart
        </button>
      </div>
    </div>
  );
}
