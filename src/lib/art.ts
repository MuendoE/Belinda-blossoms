// Illustration recipes. Each product stores a compact JSON recipe that the
// <FlowerArt> component turns into an SVG bouquet. Swap in real photography
// later by setting Product.image; the recipe stays as a fallback.

export type BloomType =
  | "rose" | "tulip" | "sunflower" | "gerbera" | "daisy" | "chrysanthemum" | "dahlia"
  | "protea" | "pincushion" | "lily" | "calla" | "orchid" | "carnation" | "peony"
  | "ranunculus" | "hydrangea" | "agapanthus" | "lisianthus" | "freesia" | "poppy"
  | "strelitzia" | "succulent" | "jade"
  // spikes, fillers and foliage
  | "lavender" | "stock" | "gypsophila" | "eucalyptus" | "monstera" | "fynbos";

export type Container = "wrap" | "vase" | "box" | "basket" | "pot" | "wreath" | "spray" | "jar" | "single" | "extra";

export type ExtraKind = "chocolates" | "teddy" | "balloon" | "candle" | "vase" | "bottle" | "macarons" | "mug" | "card" | "tea";

export type GoodieKind = "bottle" | "jar" | "tin" | "box" | "bag";

export type ArtRecipe = {
  /** container */
  c: Container;
  /** container colour (paper, vase glass, box, pot, basket) */
  w?: string;
  /** ribbon colour */
  rb?: string;
  /** blooms: [type, colour, count] */
  b?: [BloomType, string, number][];
  /** hamper goodies: [kind, colour] */
  g?: [GoodieKind, string][];
  /** extra illustration kind */
  k?: ExtraKind;
};

export function parseArt(json: string | null | undefined): ArtRecipe {
  if (!json) return { c: "wrap", b: [["rose", "#EE7FA6", 7]] };
  try {
    const parsed = JSON.parse(json) as ArtRecipe;
    return parsed && parsed.c ? parsed : { c: "wrap", b: [["rose", "#EE7FA6", 7]] };
  } catch {
    return { c: "wrap", b: [["rose", "#EE7FA6", 7]] };
  }
}

/** Deterministic PRNG so the same product always draws the same bouquet. */
export function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  return "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
}

export function mix(a: string, b: string, t: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
}

/** Negative amounts darken towards a deep plum (warmer than black), positive lighten. */
export function shade(hex: string, amount: number): string {
  return amount < 0 ? mix(hex, "#2A1A22", -amount) : mix(hex, "#FFFFFF", amount);
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Soft background tint for a product panel, taken from its main colour. */
export function artTint(recipe: ArtRecipe): string {
  const main = recipe.b?.find(([t]) => !["eucalyptus", "monstera", "fynbos", "gypsophila"].includes(t))?.[1] ?? recipe.w ?? "#EE7FA6";
  if (luminance(main) > 0.75) return "#E8EFE4";
  return mix(main, "#FFFFFF", 0.84);
}
