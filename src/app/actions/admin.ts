"use server";

// Studio (staff-only) actions. Every action checks requireAdmin() itself:
// server actions are public endpoints, so the /admin layout check isn't enough.
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { nextStatus, previousStatus, senderUpdate } from "@/app/admin/_lib/orders";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { appUrl, notify, sendEmail } from "@/lib/notify";
import { SEASON_ORDER, type SeasonId } from "@/lib/seasons";

function refresh(reference?: string) {
  revalidatePath("/admin", "layout");
  revalidatePath("/account", "layout");
  if (reference) revalidatePath(`/orders/${reference}`);
}

/**
 * Moves an order one step along paid → preparing → out_for_delivery →
 * delivered and tells the sender. `from` guards against two tablets
 * advancing the same order twice.
 */
export async function advanceOrder(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const from = String(formData.get("from") ?? "");
  const to = nextStatus(from);
  if (!id || !to) return;

  const { count } = await prisma.order.updateMany({ where: { id, status: from }, data: { status: to } });
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return;
  if (count === 1) {
    const update = senderUpdate(order, to);
    if (update) {
      if (order.userId) await notify(order.userId, { ...update, href: `/orders/${order.reference}` });
      await sendEmail(order.senderEmail, update.title, `${update.body}\n\nTrack it: ${appUrl(`/orders/${order.reference}`)}`);
    }
  }
  refresh(order.reference);
}

/** Undo a mis-tap: one step back. The sender isn't notified. */
export async function revertOrder(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const from = String(formData.get("from") ?? "");
  const to = previousStatus(from);
  if (!id || !to) return;
  await prisma.order.updateMany({ where: { id, status: from }, data: { status: to } });
  const order = await prisma.order.findUnique({ where: { id }, select: { reference: true } });
  refresh(order?.reference);
}

export type ProductFormState = { error?: string; ok?: boolean } | undefined;

function isImageUrl(v: string) {
  if (v.startsWith("/") && !v.startsWith("//")) return true;
  try {
    const url = new URL(v);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

const productSchema = z.object({
  id: z.string().min(1),
  price: z.coerce
    .number({ invalid_type_error: "Enter the price in whole rand." })
    .int("Enter the price in whole rand, without cents.")
    .min(1, "The price must be at least R1.")
    .max(100_000, "That price looks too high. Check it and try again."),
  shortDescription: z.string().trim().min(10, "Write a short description of at least 10 characters.").max(160, "Keep the short description under 160 characters."),
  description: z.string().trim().min(20, "Write a description of at least 20 characters.").max(2000, "Keep the description under 2 000 characters."),
  image: z
    .string()
    .trim()
    .max(500, "That image address is too long.")
    .refine((v) => v === "" || isImageUrl(v), "Use an image address starting with https://, or leave it empty to use the illustration."),
  active: z.boolean(),
  bestseller: z.boolean(),
  seasons: z.array(z.enum(SEASON_ORDER as [SeasonId, ...SeasonId[]])),
});

export async function updateProduct(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const parsed = productSchema.safeParse({
    id: formData.get("id"),
    price: String(formData.get("price") ?? "").replace(/[R\s]/gi, ""),
    shortDescription: formData.get("shortDescription") ?? "",
    description: formData.get("description") ?? "",
    image: formData.get("image") ?? "",
    active: formData.get("active") === "on",
    bestseller: formData.get("bestseller") === "on",
    seasons: formData.getAll("seasons").map(String),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the details and try again." };
  const { id, seasons, image, ...data } = parsed.data;

  const updated = await prisma.product.updateMany({
    where: { id },
    // Seasons are stored in calendar order so the shop's season badges stay consistent.
    data: { ...data, image: image || null, seasons: SEASON_ORDER.filter((s) => seasons.includes(s)).join(",") },
  });
  if (updated.count === 0) return { error: "That product no longer exists." };

  revalidatePath("/", "layout");
  return { ok: true };
}

/** One-tap switches on the product list. */
export async function toggleProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const field = formData.get("field");
  const value = formData.get("value") === "true";
  if (!id || (field !== "active" && field !== "bestseller")) return;
  await prisma.product.updateMany({ where: { id }, data: { [field]: value } });
  revalidatePath("/", "layout");
}
