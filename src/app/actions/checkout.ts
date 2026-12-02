"use server";

import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { resolveCart } from "@/lib/cart";
import { ADDRESS_TYPES } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { CITIES, deliveryFee, getOption, resolveDelivery, WINDOWS } from "@/lib/delivery";
import { orderReference } from "@/lib/ids";
import { checkoutForm, payfastConfig, type PayFastRedirect } from "@/lib/payfast";
import { PLACED } from "@/lib/payments";
import { tierFor } from "@/lib/personalise";

/** Either an error to show, or the signed PayFast form the browser should post. */
export type CheckoutState = { error?: string; payfast?: PayFastRedirect } | undefined;

const text = (max: number) => z.string().trim().max(max);
const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);

const schema = z.object({
  deliveryOption: z.string(),
  city: z.enum(CITIES.map((c) => c.id) as [string, ...string[]], { errorMap: () => ({ message: "Choose a delivery city." }) }),
  deliveryDate: optional(10),
  deliveryWindow: optional(20),
  recipientId: optional(40),
  recipientName: text(80).min(2, "Enter the recipient's name."),
  recipientPhone: text(20).min(9, "Enter the recipient's phone number so the driver can reach them."),
  addressType: optional(20),
  addressLine: optional(160),
  suburb: optional(80),
  postalCode: optional(10),
  deliveryInstructions: optional(300),
  cardMessage: optional(300),
  cardSignOff: optional(60),
  anonymous: z.boolean(),
  senderName: optional(80),
  senderEmail: optional(160),
  senderPhone: optional(20),
  saveRecipient: z.boolean(),
  remindNextYear: z.boolean(),
});

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const get = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" ? v : undefined;
  };
  const parsed = schema.safeParse({
    deliveryOption: get("deliveryOption") ?? "",
    city: get("city") ?? "",
    deliveryDate: get("deliveryDate"),
    deliveryWindow: get("deliveryWindow"),
    recipientId: get("recipientId"),
    recipientName: get("recipientName") ?? "",
    recipientPhone: get("recipientPhone") ?? "",
    addressType: get("addressType"),
    addressLine: get("addressLine"),
    suburb: get("suburb"),
    postalCode: get("postalCode"),
    deliveryInstructions: get("deliveryInstructions"),
    cardMessage: get("cardMessage"),
    cardSignOff: get("cardSignOff"),
    anonymous: formData.get("anonymous") === "on",
    senderName: get("senderName"),
    senderEmail: get("senderEmail"),
    senderPhone: get("senderPhone"),
    saveRecipient: formData.get("saveRecipient") === "on",
    remindNextYear: formData.get("remindNextYear") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the highlighted details." };
  const d = parsed.data;

  const payfast = payfastConfig();
  if (!payfast) {
    console.error("[checkout] PayFast isn't configured: set PAYFAST_MERCHANT_ID and PAYFAST_MERCHANT_KEY (see README).");
    return { error: "We can't take payments right now. Please try again shortly." };
  }

  const option = getOption(d.deliveryOption);
  if (!option) return { error: "Choose a delivery option." };
  if (option.id !== "collect" && (!d.addressLine || !d.suburb)) {
    return { error: "Enter the street address and suburb for delivery." };
  }
  if (d.addressType && !(d.addressType in ADDRESS_TYPES)) return { error: "Choose an address type." };
  if (d.deliveryWindow && !(d.deliveryWindow in WINDOWS)) return { error: "Choose a delivery window." };

  const delivery = resolveDelivery({ option: option.id, city: d.city, date: d.deliveryDate, window: d.deliveryWindow });
  if ("error" in delivery) return { error: delivery.error };

  const cart = await resolveCart();
  if (cart.lines.length === 0) return { error: "Your cart is empty." };

  const user = await getCurrentUser();
  const senderName = user?.name ?? d.senderName;
  const senderEmail = user?.email ?? d.senderEmail?.toLowerCase();
  if (!senderName || senderName.length < 2) return { error: "Enter your name." };
  if (!senderEmail || !z.string().email().safeParse(senderEmail).success) return { error: "Enter a valid email address for your receipt." };

  // Member perks
  let discount = 0;
  let freeDelivery = false;
  if (user) {
    const orderCount = await prisma.order.count({ where: { userId: user.id, ...PLACED } });
    const { tier } = tierFor(orderCount);
    discount = Math.round(cart.subtotal * tier.discount);
    freeDelivery = tier.freeDelivery;
  }
  const fee = deliveryFee(option.id, d.city, cart.subtotal, freeDelivery);
  const total = cart.subtotal - discount + fee;

  // Gift link: only the sender who owns it can pay for it.
  let giftLinkId: string | undefined;
  let occasionSlug = cart.occasion;
  if (cart.giftLinkId && user) {
    const link = await prisma.giftLink.findFirst({
      where: { id: cart.giftLinkId, userId: user.id, status: "chosen" },
      include: { occasion: { select: { slug: true } } },
    });
    if (link) {
      giftLinkId = link.id;
      occasionSlug = link.occasion?.slug ?? occasionSlug;
    }
  }

  // Saved recipient (must belong to this user).
  let recipientId: string | undefined;
  if (user && d.recipientId) {
    const r = await prisma.recipient.findFirst({ where: { id: d.recipientId, userId: user.id }, select: { id: true } });
    recipientId = r?.id;
  }

  // The order is created as pending and the cart is kept: the PayFast ITN marks it
  // paid (and links the gift link, adds the reminder, sends the confirmation),
  // and /checkout/return empties the cart. Cancelling on PayFast leaves both as they are.
  const reference = orderReference();
  const order = await prisma.$transaction(async (tx) => {
    if (user && d.saveRecipient) {
      const address = {
        name: d.recipientName,
        phone: d.recipientPhone,
        ...(option.id !== "collect"
          ? { addressLine: d.addressLine, suburb: d.suburb, city: d.city, postalCode: d.postalCode, addressType: d.addressType }
          : {}),
      };
      if (recipientId) {
        // Keep the saved name (it may be fuller than what was typed); refresh contact details.
        const { name: _name, ...details } = address;
        void _name;
        await tx.recipient.update({ where: { id: recipientId }, data: details });
      } else {
        const created = await tx.recipient.create({ data: { userId: user.id, ...address } });
        recipientId = created.id;
      }
    }

    // A gift link belongs to one order. If an earlier checkout for it was never
    // paid (cancelled on PayFast, tab closed), this new attempt takes it over.
    if (giftLinkId) {
      await tx.order.updateMany({ where: { giftLinkId, status: "pending" }, data: { giftLinkId: null } });
    }

    const created = await tx.order.create({
      data: {
        reference,
        userId: user?.id,
        recipientId,
        giftLinkId,
        occasionSlug,
        status: "pending",
        senderName,
        senderEmail,
        senderPhone: user?.phone ?? d.senderPhone,
        recipientName: d.recipientName,
        recipientPhone: d.recipientPhone,
        addressLine: option.id === "collect" ? null : d.addressLine,
        suburb: option.id === "collect" ? null : d.suburb,
        city: d.city,
        postalCode: option.id === "collect" ? null : d.postalCode,
        addressType: option.id === "collect" ? null : d.addressType,
        deliveryInstructions: d.deliveryInstructions,
        deliveryOption: option.id,
        deliveryDate: delivery.date,
        deliveryWindow: d.deliveryWindow,
        cardMessage: d.cardMessage,
        cardSignOff: d.cardSignOff,
        anonymous: d.anonymous,
        subtotal: cart.subtotal,
        discount,
        deliveryFee: fee,
        total,
        paymentMethod: "payfast", // the buyer picks card, EFT, SnapScan etc. on PayFast's page
        paymentProvider: "payfast",
        remindNextYear: Boolean(user && d.remindNextYear),
        items: {
          create: cart.lines.map((l) => ({
            productId: l.productId,
            packageId: l.packageId,
            name: l.name,
            unitPrice: l.unitPrice,
            quantity: l.qty,
          })),
        },
      },
    });
    return created;
  });

  return {
    payfast: checkoutForm(payfast, {
      reference: order.reference,
      total: order.total,
      senderName,
      senderEmail,
      description: cart.lines.map((l) => `${l.qty} x ${l.name}`).join(", "),
    }),
  };
}
