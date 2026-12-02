import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutForm, type CheckoutResume, type SavedRecipient } from "@/components/CheckoutForm";
import { Icon } from "@/components/Icon";
import { getCurrentUser } from "@/lib/auth";
import { resolveCart } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { saNow } from "@/lib/delivery";
import { csv } from "@/lib/format";
import { payfastConfig } from "@/lib/payfast";
import { PLACED } from "@/lib/payments";
import { tierFor } from "@/lib/personalise";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  const cart = await resolveCart();
  if (cart.lines.length === 0) redirect("/cart");

  // PayFast's cancel_url brings the sender back here with the unpaid order's reference.
  const { cancelled } = await searchParams;
  const user = await getCurrentUser();
  const [orderCount, recipients, giftLink, cancelledOrder] = await Promise.all([
    user ? prisma.order.count({ where: { userId: user.id, ...PLACED } }) : 0,
    user ? prisma.recipient.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } }) : [],
    cart.giftLinkId && user
      ? prisma.giftLink.findFirst({ where: { id: cart.giftLinkId, userId: user.id, status: "chosen" }, include: { occasion: true, recipient: { select: { name: true } } } })
      : null,
    typeof cancelled === "string" && cancelled
      ? prisma.order.findFirst({ where: { reference: cancelled, status: "pending", userId: user?.id ?? null } })
      : null,
  ]);

  const resume: CheckoutResume | null = cancelledOrder
    ? {
        recipientId: cancelledOrder.recipientId,
        recipientName: cancelledOrder.recipientName,
        phone: cancelledOrder.recipientPhone,
        addressLine: cancelledOrder.addressLine ?? "",
        suburb: cancelledOrder.suburb ?? "",
        city: cancelledOrder.city,
        postalCode: cancelledOrder.postalCode ?? "",
        addressType: cancelledOrder.addressType ?? "home",
        deliveryOption: cancelledOrder.deliveryOption,
        deliveryDate: cancelledOrder.deliveryDate,
        deliveryWindow: cancelledOrder.deliveryWindow,
        deliveryInstructions: cancelledOrder.deliveryInstructions ?? "",
        cardMessage: cancelledOrder.cardMessage ?? "",
        cardSignOff: cancelledOrder.cardSignOff ?? "",
        anonymous: cancelledOrder.anonymous,
        senderName: cancelledOrder.senderName,
        senderEmail: cancelledOrder.senderEmail,
        senderPhone: cancelledOrder.senderPhone ?? "",
      }
    : null;

  const occasionSlug = giftLink?.occasion?.slug ?? cart.occasion;
  const occasion = occasionSlug ? await prisma.occasion.findUnique({ where: { slug: occasionSlug } }) : null;
  const { tier } = tierFor(orderCount);

  const saved: SavedRecipient[] = recipients.map((r) => ({
    id: r.id,
    name: r.name,
    relationship: r.relationship,
    phone: r.phone ?? "",
    addressLine: r.addressLine ?? "",
    suburb: r.suburb ?? "",
    city: r.city ?? "",
    postalCode: r.postalCode ?? "",
    addressType: r.addressType ?? "home",
    notes: r.notes,
    likes: [...csv(r.likedColours), ...csv(r.likedFlowers)],
  }));

  return (
    <div className="container-page pt-8">
      <h1 className="text-[2.3rem] sm:text-[2.8rem]">Checkout</h1>
      {cancelled !== undefined && (
        <div role="status" className="mt-5 flex gap-3 rounded-xl bg-protea-tint px-4 py-3 text-sm">
          <Icon name="x" className="mt-0.5 size-5 shrink-0 text-protea-deep" strokeWidth={2.2} />
          <p>
            <span className="font-semibold text-protea-deep">Payment cancelled. You haven&rsquo;t been charged.</span>{" "}
            Your cart {resume ? "and details are" : "is"} still here. Check everything below and pay when you&rsquo;re ready.
          </p>
        </div>
      )}
      <CheckoutForm
        resume={resume}
        sandbox={payfastConfig()?.sandbox ?? true}
        now={saNow()}
        lines={cart.lines.map((l) => ({ key: l.key, name: l.name, qty: l.qty, lineTotal: l.lineTotal, art: l.art, artSeed: l.artSeed, image: l.image }))}
        subtotal={cart.subtotal}
        member={user ? { name: user.name, email: user.email, tierName: tier.name, discountRate: tier.discount, freeDelivery: tier.freeDelivery } : null}
        recipients={saved}
        cardMessages={occasion ? (JSON.parse(occasion.cardMessages) as string[]) : []}
        occasionName={occasion?.name ?? null}
        giftLink={
          giftLink
            ? {
                recipientName: giftLink.recipient?.name ?? giftLink.recipientName,
                recipientId: giftLink.recipientId,
                phone: giftLink.phone ?? "",
                addressLine: giftLink.addressLine ?? "",
                suburb: giftLink.suburb ?? "",
                city: giftLink.city ?? "",
                postalCode: giftLink.postalCode ?? "",
                addressType: giftLink.addressType ?? "home",
                preferredDate: giftLink.preferredDate,
              }
            : null
        }
      />
    </div>
  );
}
