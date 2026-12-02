"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { readCart, writeCart, type CartState } from "@/lib/cart";
import { prisma } from "@/lib/db";

function clampQty(n: number) {
  return Number.isFinite(n) ? Math.min(20, Math.max(1, Math.round(n))) : 1;
}

function upsert(cart: CartState, kind: "product" | "package", slug: string, qty: number) {
  const existing = cart.lines.find((l) => l.kind === kind && l.slug === slug);
  if (existing) existing.qty = clampQty(existing.qty + qty);
  else cart.lines.push({ kind, slug, qty: clampQty(qty) });
}

export async function addToCart(formData: FormData) {
  const kind = formData.get("kind") === "package" ? "package" : "product";
  const slug = String(formData.get("slug") ?? "");
  const qty = clampQty(Number(formData.get("qty") ?? 1));
  const extras = formData.getAll("extras").map(String).filter(Boolean);
  const occasion = formData.get("occasion")?.toString() || undefined;

  const exists =
    kind === "product"
      ? await prisma.product.findFirst({ where: { slug, active: true }, select: { id: true } })
      : await prisma.package.findUnique({ where: { slug }, select: { id: true } });
  if (!exists) redirect("/shop");

  const validExtras = extras.length
    ? await prisma.product.findMany({ where: { slug: { in: extras }, category: "extra", active: true }, select: { slug: true } })
    : [];

  const cart = await readCart();
  upsert(cart, kind, slug, qty);
  for (const e of validExtras) upsert(cart, "product", e.slug, 1);
  if (occasion) cart.occasion = occasion;
  await writeCart(cart);
  revalidatePath("/", "layout");
  redirect(`/cart?added=${encodeURIComponent(slug)}`);
}

export async function updateQuantity(formData: FormData) {
  const key = String(formData.get("key") ?? "");
  const delta = Number(formData.get("delta") ?? 0);
  const [kind, slug] = key.split(":");
  const cart = await readCart();
  const line = cart.lines.find((l) => l.kind === kind && l.slug === slug);
  if (line) {
    const next = line.qty + delta;
    if (next <= 0) cart.lines = cart.lines.filter((l) => l !== line);
    else line.qty = clampQty(next);
  }
  if (cart.lines.length === 0) delete cart.giftLinkId;
  await writeCart(cart);
  revalidatePath("/", "layout");
}

export async function removeLine(formData: FormData) {
  const key = String(formData.get("key") ?? "");
  const [kind, slug] = key.split(":");
  const cart = await readCart();
  cart.lines = cart.lines.filter((l) => !(l.kind === kind && l.slug === slug));
  if (cart.lines.length === 0) delete cart.giftLinkId;
  await writeCart(cart);
  revalidatePath("/", "layout");
}

export async function clearCart() {
  await writeCart({ lines: [] });
  revalidatePath("/", "layout");
  redirect("/cart");
}
