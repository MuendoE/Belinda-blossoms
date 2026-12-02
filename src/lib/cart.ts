import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "./db";

const COOKIE = "bb_cart";

const cartSchema = z.object({
  lines: z
    .array(
      z.object({
        kind: z.enum(["product", "package"]),
        slug: z.string().max(80),
        qty: z.number().int().min(1).max(20),
      }),
    )
    .max(30),
  giftLinkId: z.string().max(40).optional(),
  occasion: z.string().max(80).optional(),
});

export type CartState = z.infer<typeof cartSchema>;
export type CartLine = CartState["lines"][number];

export async function readCart(): Promise<CartState> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return { lines: [] };
  try {
    return cartSchema.parse(JSON.parse(raw));
  } catch {
    return { lines: [] };
  }
}

/** Call only from a server action (it sets a cookie). */
export async function writeCart(state: CartState) {
  const jar = await cookies();
  if (state.lines.length === 0) {
    jar.delete(COOKIE);
    return;
  }
  jar.set(COOKIE, JSON.stringify(state), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function cartCount(): Promise<number> {
  const cart = await readCart();
  return cart.lines.reduce((n, l) => n + l.qty, 0);
}

export type ResolvedLine = {
  key: string;
  kind: "product" | "package";
  slug: string;
  name: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
  art: string;
  artSeed: string;
  /** Product photo (the main flower for a package), when there is one. */
  image: string | null;
  category: string;
  href: string;
  includes: string[];
  productId?: string;
  packageId?: string;
};

export async function resolveCart(state?: CartState) {
  const cart = state ?? (await readCart());
  const productSlugs = cart.lines.filter((l) => l.kind === "product").map((l) => l.slug);
  const packageSlugs = cart.lines.filter((l) => l.kind === "package").map((l) => l.slug);

  const [products, packages] = await Promise.all([
    productSlugs.length
      ? prisma.product.findMany({ where: { slug: { in: productSlugs }, active: true } })
      : Promise.resolve([]),
    packageSlugs.length
      ? prisma.package.findMany({
          where: { slug: { in: packageSlugs } },
          include: { occasion: true, items: { include: { product: true } } },
        })
      : Promise.resolve([]),
  ]);

  const lines: ResolvedLine[] = [];
  for (const line of cart.lines) {
    if (line.kind === "product") {
      const p = products.find((x) => x.slug === line.slug);
      if (!p) continue;
      lines.push({
        key: `product:${p.slug}`,
        kind: "product",
        slug: p.slug,
        name: p.name,
        unitPrice: p.price,
        qty: line.qty,
        lineTotal: p.price * line.qty,
        art: p.art,
        artSeed: p.slug,
        image: p.image,
        category: p.category,
        href: `/shop/${p.slug}`,
        includes: [],
        productId: p.id,
      });
    } else {
      const pkg = packages.find((x) => x.slug === line.slug);
      if (!pkg) continue;
      const main = pkg.items.find((i) => i.product.category !== "extra") ?? pkg.items[0];
      lines.push({
        key: `package:${pkg.slug}`,
        kind: "package",
        slug: pkg.slug,
        name: `${pkg.occasion.name}: ${pkg.name}`,
        unitPrice: pkg.price,
        qty: line.qty,
        lineTotal: pkg.price * line.qty,
        art: main?.product.art ?? "{}",
        artSeed: main?.product.slug ?? pkg.slug,
        image: main?.product.image ?? null,
        category: "package",
        href: `/occasions/${pkg.occasion.slug}#${pkg.slug}`,
        includes: pkg.items.map((i) => (i.quantity > 1 ? `${i.quantity} × ${i.product.name}` : i.product.name)),
        packageId: pkg.id,
      });
    }
  }

  const subtotal = lines.reduce((n, l) => n + l.lineTotal, 0);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  return { lines, subtotal, count, giftLinkId: cart.giftLinkId, occasion: cart.occasion };
}
