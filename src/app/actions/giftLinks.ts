"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { writeCart } from "@/lib/cart";
import { ADDRESS_TYPES, COLOURS, GIFT_LINK_GROUPS } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { CITIES, MAX_DAYS_AHEAD, addDays, saNow } from "@/lib/delivery";
import { csv, firstName, toCsv } from "@/lib/format";
import { BUDGETS, MAX_EXTRAS, categoriesFor, linkState } from "@/lib/giftLinks";
import { giftLinkToken } from "@/lib/ids";
import { appUrl, notify, sendEmail } from "@/lib/notify";

export type GiftFormState = { error?: string } | undefined;

const createSchema = z.object({
  recipientId: z.string().max(40).optional(),
  recipientName: z.string().trim().min(1, "Who is the link for? Enter their name.").max(60),
  relationship: z.string().trim().max(40).optional(),
  occasion: z.string().max(80).optional(),
  budget: z.enum(BUDGETS.map((b) => b.value) as [string, ...string[]]),
  groups: z.array(z.enum(Object.keys(GIFT_LINK_GROUPS) as [string, ...string[]])).min(1, "Choose at least one thing they can pick from."),
  message: z.string().trim().max(400, "Keep your message under 400 characters."),
  askAddress: z.boolean(),
  expiresIn: z.enum(["3", "7", "14"]),
});

export async function createGiftLink(_prev: GiftFormState, formData: FormData): Promise<GiftFormState> {
  const user = await requireUser("/let-them-choose");
  const parsed = createSchema.safeParse({
    recipientId: formData.get("recipientId") || undefined,
    recipientName: formData.get("recipientName") ?? "",
    relationship: formData.get("relationship") || undefined,
    occasion: formData.get("occasion") || undefined,
    budget: formData.get("budget") ?? "800",
    groups: formData.getAll("groups").map(String),
    message: formData.get("message") ?? "",
    askAddress: formData.get("askAddress") === "on",
    expiresIn: formData.get("expiresIn") ?? "7",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const d = parsed.data;
  if (!d.groups.some((g) => g !== "extras")) {
    return { error: "Include flowers, plants or hampers. Little extras can't be the whole gift." };
  }

  let recipientId: string | undefined;
  if (d.recipientId) {
    const r = await prisma.recipient.findFirst({ where: { id: d.recipientId, userId: user.id } });
    recipientId = r?.id;
  }
  if (!recipientId) {
    const r = await prisma.recipient.create({ data: { userId: user.id, name: d.recipientName, relationship: d.relationship } });
    recipientId = r.id;
  }

  const occasion = d.occasion ? await prisma.occasion.findUnique({ where: { slug: d.occasion } }) : null;
  const budget = BUDGETS.find((b) => b.value === d.budget)?.amount ?? null;

  const link = await prisma.giftLink.create({
    data: {
      token: giftLinkToken(),
      userId: user.id,
      recipientId,
      recipientName: firstName(d.recipientName),
      occasionId: occasion?.id,
      budget,
      categories: d.groups.join(","),
      message: d.message || "I'd love to send you some flowers. Choose the ones you like best.",
      askAddress: d.askAddress,
      expiresAt: new Date(Date.now() + Number(d.expiresIn) * 86_400_000),
    },
  });

  revalidatePath("/account", "layout");
  redirect(`/account/gift-links/${link.id}?created=1`);
}

export async function cancelGiftLink(formData: FormData) {
  const user = await requireUser("/account/gift-links");
  const id = String(formData.get("id") ?? "");
  const link = await prisma.giftLink.findFirst({ where: { id, userId: user.id } });
  if (link && ["sent", "opened", "chosen"].includes(link.status)) {
    await prisma.giftLink.update({ where: { id }, data: { status: "cancelled" } });
  }
  revalidatePath("/account", "layout");
  redirect(`/account/gift-links/${id}`);
}

/** Loads the recipient's picks into the sender's cart and goes to checkout. */
export async function payForGiftLink(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const user = await requireUser(`/account/gift-links/${id}`);
  const link = await prisma.giftLink.findFirst({
    where: { id, userId: user.id, status: "chosen" },
    include: { items: { include: { product: true } }, occasion: true },
  });
  if (!link) redirect(`/account/gift-links/${id}`);
  await writeCart({
    lines: link.items.map((i) => ({ kind: "product" as const, slug: i.product.slug, qty: i.quantity })),
    giftLinkId: link.id,
    occasion: link.occasion?.slug,
  });
  revalidatePath("/", "layout");
  redirect("/checkout");
}

const choiceSchema = z.object({
  main: z.string().min(1, "Choose your flowers first."),
  extras: z.array(z.string()).max(MAX_EXTRAS, `Choose up to ${MAX_EXTRAS} extras.`),
  note: z.string().trim().max(300, "Keep your note under 300 characters.").optional(),
  likedColours: z.array(z.string()).max(12),
  phone: z.string().trim().max(20).optional(),
  addressLine: z.string().trim().max(160).optional(),
  suburb: z.string().trim().max(80).optional(),
  city: z.string().max(40).optional(),
  postalCode: z.string().trim().max(10).optional(),
  addressType: z.string().max(20).optional(),
  preferredDate: z.string().max(10).optional(),
});

/** Public action: the recipient submits their picks. Prices are never sent to them. */
export async function submitGiftChoice(token: string, _prev: GiftFormState, formData: FormData): Promise<GiftFormState> {
  const link = await prisma.giftLink.findUnique({ where: { token }, include: { user: true } });
  if (!link) return { error: "This link isn't valid any more." };
  const state = linkState(link);
  if (state === "ordered") return { error: "Your gift has already been sent, so your picks can't be changed." };
  if (state === "cancelled" || state === "expired") return { error: "This link is no longer active." };

  const opt = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" && v.trim() ? v : undefined;
  };
  const parsed = choiceSchema.safeParse({
    main: opt("main") ?? "",
    extras: formData.getAll("extras").map(String).filter(Boolean),
    note: opt("note"),
    likedColours: formData.getAll("likedColours").map(String).filter((c) => c in COLOURS),
    phone: opt("phone"),
    addressLine: opt("addressLine"),
    suburb: opt("suburb"),
    city: opt("city"),
    postalCode: opt("postalCode"),
    addressType: opt("addressType"),
    preferredDate: opt("preferredDate"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const d = parsed.data;

  const allowed = categoriesFor(csv(link.categories));
  const slugs = [d.main, ...d.extras];
  const products = await prisma.product.findMany({ where: { slug: { in: slugs }, active: true } });
  const main = products.find((p) => p.slug === d.main);
  const extras = d.extras.map((s) => products.find((p) => p.slug === s)).filter((p) => p !== undefined);
  if (!main || main.category === "extra" || !allowed.includes(main.category)) return { error: "That choice isn't available. Choose again." };
  if (extras.some((e) => e.category !== "extra" || !allowed.includes("extra"))) return { error: "One of your extras isn't available. Choose again." };
  const total = main.price + extras.reduce((n, e) => n + e.price, 0);
  if (link.budget && total > link.budget) return { error: "Those picks don't all fit. Remove an extra and try again." };

  if (link.askAddress) {
    if (!d.phone || d.phone.length < 9) return { error: "Enter your phone number so the driver can reach you." };
    if (!d.addressLine || !d.suburb) return { error: "Enter your street address and suburb." };
    if (!d.city || !CITIES.some((c) => c.id === d.city)) return { error: "Choose your city." };
    if (d.addressType && !(d.addressType in ADDRESS_TYPES)) return { error: "Choose an address type." };
  }
  if (d.preferredDate) {
    const today = saNow().date;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.preferredDate) || d.preferredDate <= today || d.preferredDate > addDays(today, MAX_DAYS_AHEAD)) {
      return { error: "Choose a delivery date from tomorrow onwards." };
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.giftLinkItem.deleteMany({ where: { giftLinkId: link.id } });
    await tx.giftLink.update({
      where: { id: link.id },
      data: {
        status: "chosen",
        chosenAt: new Date(),
        openedAt: link.openedAt ?? new Date(),
        responseNote: d.note,
        likedColours: toCsv(d.likedColours),
        preferredDate: d.preferredDate,
        ...(link.askAddress
          ? { phone: d.phone, addressLine: d.addressLine, suburb: d.suburb, city: d.city, postalCode: d.postalCode, addressType: d.addressType ?? "home" }
          : {}),
        items: { create: [main, ...extras].map((p) => ({ productId: p.id })) },
      },
    });

    // Teach the sender's address book what this person likes.
    if (link.recipientId) {
      const r = await tx.recipient.findUnique({ where: { id: link.recipientId } });
      if (r) {
        await tx.recipient.update({
          where: { id: r.id },
          data: {
            likedColours: toCsv([...csv(r.likedColours), ...d.likedColours, ...csv(main.colours)]),
            likedFlowers: toCsv([...csv(r.likedFlowers), ...csv(main.flowers)]),
            ...(link.askAddress
              ? { phone: d.phone, addressLine: d.addressLine, suburb: d.suburb, city: d.city, postalCode: d.postalCode, addressType: d.addressType ?? "home" }
              : {}),
          },
        });
      }
    }
  });

  const names = [main, ...extras].map((p) => p.name).join(", ");
  const href = `/account/gift-links/${link.id}`;
  await notify(link.userId, {
    title: `${link.recipientName} has made their choice`,
    body: `${names}. Review the prices and pay to send it.`,
    href,
  });
  await sendEmail(
    link.user.email,
    `${link.recipientName} has chosen their flowers`,
    `${link.recipientName} picked: ${names}.\n${d.note ? `\nTheir note: "${d.note}"\n` : ""}\nReview the prices and send it: ${appUrl(href)}`,
  );

  revalidatePath(`/g/${token}`);
  redirect(`/g/${token}?sent=1`);
}
