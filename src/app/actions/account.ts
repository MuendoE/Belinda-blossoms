"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { readCart, writeCart } from "@/lib/cart";
import { COLOURS } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { CITIES } from "@/lib/delivery";
import { toCsv } from "@/lib/format";

export async function saveFavourites(formData: FormData) {
  const user = await requireUser("/account");
  const colours = formData.getAll("colours").map(String).filter((c) => c in COLOURS);
  const flowers = formData.getAll("flowers").map(String).filter((f) => /^[a-z]{3,20}$/.test(f));
  await prisma.user.update({
    where: { id: user.id },
    data: { favouriteColours: toCsv(colours), favouriteFlowers: toCsv(flowers) },
  });
  revalidatePath("/", "layout");
}

export async function markNotificationsRead() {
  const user = await requireUser("/account");
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  revalidatePath("/", "layout");
}

export type AccountFormState = { error?: string; ok?: boolean } | undefined;

const recipientSchema = z.object({
  name: z.string().trim().min(1, "Enter their name.").max(80),
  relationship: z.string().trim().max(40).optional(),
  phone: z.string().trim().max(20).optional(),
  addressLine: z.string().trim().max(160).optional(),
  suburb: z.string().trim().max(80).optional(),
  city: z.string().optional(),
  postalCode: z.string().trim().max(10).optional(),
  notes: z.string().trim().max(300).optional(),
});

export async function addRecipient(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const user = await requireUser("/account/recipients");
  const val = (k: string) => (formData.get(k)?.toString().trim() || undefined);
  const parsed = recipientSchema.safeParse({
    name: val("name") ?? "",
    relationship: val("relationship"),
    phone: val("phone"),
    addressLine: val("addressLine"),
    suburb: val("suburb"),
    city: val("city"),
    postalCode: val("postalCode"),
    notes: val("notes"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  if (parsed.data.city && !CITIES.some((c) => c.id === parsed.data.city)) return { error: "Choose a city from the list." };
  await prisma.recipient.create({ data: { userId: user.id, ...parsed.data, addressType: "home" } });
  revalidatePath("/account", "layout");
  return { ok: true };
}

export async function deleteRecipient(formData: FormData) {
  const user = await requireUser("/account/recipients");
  const id = String(formData.get("id") ?? "");
  await prisma.recipient.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/account", "layout");
}

export async function addReminder(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const user = await requireUser("/account/recipients");
  const label = formData.get("label")?.toString().trim() ?? "";
  const month = Number(formData.get("month"));
  const day = Number(formData.get("day"));
  const recipientId = formData.get("recipientId")?.toString() || undefined;
  const occasionSlug = formData.get("occasionSlug")?.toString() || undefined;
  if (label.length < 2 || label.length > 80) return { error: "Give the date a short name, like \"Mom's birthday\"." };
  const days = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (!(month >= 1 && month <= 12) || !(day >= 1 && day <= days[month - 1])) return { error: "Choose a valid date." };
  if (recipientId && !(await prisma.recipient.findFirst({ where: { id: recipientId, userId: user.id } }))) {
    return { error: "Choose someone from your list." };
  }
  if (occasionSlug && !(await prisma.occasion.findUnique({ where: { slug: occasionSlug } }))) {
    return { error: "Choose an occasion from the list." };
  }
  await prisma.reminder.create({
    data: {
      userId: user.id,
      label,
      monthDay: `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      recipientId,
      occasionSlug,
    },
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteReminder(formData: FormData) {
  const user = await requireUser("/account/recipients");
  const id = String(formData.get("id") ?? "");
  await prisma.reminder.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/", "layout");
}

/** "Send again": puts a past order's items back in the cart. */
export async function reorder(formData: FormData) {
  const user = await requireUser("/account/orders");
  const id = String(formData.get("id") ?? "");
  const order = await prisma.order.findFirst({
    where: { id, userId: user.id },
    include: { items: { include: { product: true, package: true } } },
  });
  if (!order) redirect("/account/orders");
  const cart = await readCart();
  for (const item of order.items) {
    const kind = item.product ? "product" : "package";
    const slug = item.product?.slug ?? item.package?.slug;
    if (!slug) continue;
    const existing = cart.lines.find((l) => l.kind === kind && l.slug === slug);
    if (existing) existing.qty = Math.min(20, existing.qty + item.quantity);
    else cart.lines.push({ kind, slug, qty: item.quantity });
  }
  delete cart.giftLinkId;
  if (order.occasionSlug) cart.occasion = order.occasionSlug;
  await writeCart(cart);
  revalidatePath("/", "layout");
  redirect("/cart");
}
