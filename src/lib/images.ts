// Product photos come from images.unsplash.com, which resizes and crops on request.
// These helpers ask for the size a slot needs instead of one size for everything.

const RESIZABLE = /^https:\/\/images\.unsplash\.com\//;

/** The same photo cropped to w by h pixels. Other hosts are returned unchanged. */
export function photoAt(url: string, w: number, h = w): string {
  if (!RESIZABLE.test(url)) return url;
  const u = new URL(url);
  u.searchParams.set("w", String(w));
  u.searchParams.set("h", String(h));
  return u.toString();
}

/** A srcset for a photo shown at aspect ratio w:h = ratio, or undefined if the host can't resize. */
export function photoSrcSet(url: string, ratio = 1): string | undefined {
  if (!RESIZABLE.test(url)) return undefined;
  return [400, 800, 1200, 1600].map((w) => `${photoAt(url, w, Math.round(w / ratio))} ${w}w`).join(", ");
}

/** How wide the product page shows its photo. Shared with the photo warm-up so both ask for the same file. */
export const PRODUCT_PHOTO_SIZES = "(min-width: 1024px) 40rem, 100vw";
