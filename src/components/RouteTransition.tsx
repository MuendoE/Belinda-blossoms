"use client";

import { usePathname } from "next/navigation";
import { useEffect, ViewTransition } from "react";
import { PRODUCT_PHOTO_SIZES, photoSrcSet } from "@/lib/images";

/**
 * Animates page changes the way iOS does. Links choose the motion with
 * `transitionTypes`:
 *   "push" / "pop"      going deeper into a section, and coming back out
 *   "zoom" / "zoom-out" opening a product, and returning from it
 * Anything else (tabs, the header, the browser's back button) dissolves.
 */
const MOTION = { push: "push", pop: "pop", zoom: "zoom", "zoom-out": "zoom-out", default: "fade" };

export function RouteTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  usePhotoWarmup();
  return (
    <ViewTransition key={pathname} enter={MOTION} exit={MOTION} default="none">
      <div className="min-h-[70dvh] bg-mist">{children}</div>
    </ViewTransition>
  );
}

/**
 * When a finger lands on (or a pointer hovers) a link to a product, start
 * fetching the product page's large photo, so it's ready when the photo flies in.
 */
function usePhotoWarmup() {
  useEffect(() => {
    const warmed = new Set<string>();
    const warm = (e: Event) => {
      const link = (e.target as Element | null)?.closest?.("a[data-photo]");
      const url = link?.getAttribute("data-photo");
      if (!url || warmed.has(url)) return;
      warmed.add(url);
      const img = new Image();
      img.sizes = PRODUCT_PHOTO_SIZES;
      img.srcset = photoSrcSet(url) ?? "";
      img.src = url;
    };
    document.addEventListener("pointerdown", warm, { passive: true });
    document.addEventListener("pointerover", warm, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", warm);
      document.removeEventListener("pointerover", warm);
    };
  }, []);
}
