import type { Metadata } from "next";
import Link from "next/link";
import { submitGiftChoice } from "@/app/actions/giftLinks";
import { FlowerArt } from "@/components/FlowerArt";
import { GiftChooser, type ChoiceItem } from "@/components/GiftChooser";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { artTint, parseArt } from "@/lib/art";
import { prisma } from "@/lib/db";
import { CITIES, MAX_DAYS_AHEAD, addDays, getOption, saNow } from "@/lib/delivery";
import { csv, firstName, prettyDate } from "@/lib/format";
import { categoriesFor, linkState, petalsFor } from "@/lib/giftLinks";
import { notify } from "@/lib/notify";
import { currentSeason, isInSeason } from "@/lib/seasons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Choose your flowers", robots: { index: false, follow: false } };

const GROUP_OF: Record<string, ChoiceItem["group"]> = {
  bouquet: "flowers",
  arrangement: "flowers",
  plant: "plants",
  hamper: "hampers",
  extra: "extras",
};

export default async function GiftPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ sent?: string; edit?: string }> }) {
  const { token } = await params;
  const { sent, edit } = await searchParams;

  const link = await prisma.giftLink.findUnique({
    where: { token },
    include: {
      user: { select: { name: true } },
      occasion: { select: { name: true, suggested: true } },
      items: { include: { product: { select: { slug: true, name: true, art: true, image: true, category: true } } } },
      order: { select: { deliveryDate: true, deliveryOption: true } },
    },
  });

  if (!link) {
    return (
      <Shell>
        <Message title="This link isn't valid" body="Check you've copied the whole link, or ask the person who sent it to share it again." />
      </Shell>
    );
  }

  const state = linkState(link);
  const sender = firstName(link.user.name);

  if (state === "cancelled" || state === "expired") {
    return (
      <Shell>
        <Message
          title={state === "expired" ? "This link has expired" : "This link is no longer active"}
          body={`Ask ${sender} to send you a new one.`}
        />
      </Shell>
    );
  }

  // First visit: let the sender know.
  if (link.status === "sent") {
    await prisma.giftLink.update({ where: { id: link.id }, data: { status: "opened", openedAt: new Date() } });
    await notify(link.userId, {
      title: `${link.recipientName} opened your choice link`,
      body: "They're choosing now. We'll let you know when they've decided.",
      href: `/account/gift-links/${link.id}`,
    });
  }

  if (state === "ordered" || (state === "chosen" && edit !== "1")) {
    const option = link.order ? getOption(link.order.deliveryOption) : null;
    return (
      <Shell>
        <section className="container-page max-w-xl py-10 text-center sm:py-16">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-sage">
            <Icon name={state === "ordered" ? "truck" : "check"} className="size-7 text-leaf" strokeWidth={2.2} />
          </span>
          <h1 className="mt-5 text-[2.2rem] leading-tight sm:text-[2.8rem]">
            {state === "ordered" ? "Your flowers are on their way" : sent ? `Sent! ${sender} has your choice` : `${sender} has your choice`}
          </h1>
          <p className="mt-3 text-muted">
            {state === "ordered" && link.order
              ? link.order.deliveryOption === "collect"
                ? `${sender} is collecting them personally.`
                : `Arriving ${prettyDate(link.order.deliveryDate)}${option ? ` (${option.name.toLowerCase()})` : ""}.`
              : `${sender} will confirm and arrange delivery. We'll take good care of them.`}
          </p>
          <ul className="mt-8 grid gap-3 text-left">
            {link.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 rounded-2xl bg-white p-3">
                <span className="size-16 shrink-0 overflow-hidden rounded-xl" style={{ background: artTint(parseArt(i.product.art)) }}>
                  <FlowerArt art={i.product.art} seed={i.product.slug} image={i.product.image} className="size-full p-1" />
                </span>
                <span className="font-semibold">{i.product.name}</span>
              </li>
            ))}
          </ul>
          {state === "chosen" && (
            <Link href={`/g/${token}?edit=1`} className="btn btn-ghost mt-8">Change my choice</Link>
          )}
        </section>
      </Shell>
    );
  }

  // Build the price-free catalogue for this link.
  const allowed = categoriesFor(csv(link.categories));
  const products = await prisma.product.findMany({
    where: {
      active: true,
      category: { in: allowed },
      slug: { not: "handwritten-card" },
      ...(link.budget ? { price: { lte: link.budget } } : {}),
    },
    orderBy: { sortOrder: "asc" },
  });
  const season = currentSeason().id;
  const suggested = csv(link.occasion?.suggested);
  const toItem = (p: (typeof products)[number]): ChoiceItem => ({
    slug: p.slug,
    name: p.name,
    description: p.shortDescription,
    group: GROUP_OF[p.category] ?? "flowers",
    art: p.art,
    image: p.image,
    petals: petalsFor(p.price, link.budget),
    inSeason: isInSeason(p.seasons, season),
  });
  const rank = (p: (typeof products)[number]) =>
    (suggested.includes(p.slug) ? 4 : 0) + (isInSeason(p.seasons, season) ? 2 : 0) + (p.bestseller ? 1 : 0);
  const mains = products.filter((p) => p.category !== "extra").sort((a, b) => rank(b) - rank(a)).map(toItem);
  const extras = products.filter((p) => p.category === "extra").map(toItem);

  const today = saNow().date;
  const existingMain = link.items.find((i) => i.product.category !== "extra")?.product.slug;

  return (
    <Shell>
      <GiftChooser
        action={submitGiftChoice.bind(null, token)}
        senderFirstName={sender}
        recipientName={link.recipientName}
        message={link.message}
        occasionName={link.occasion?.name ?? null}
        budgeted={Boolean(link.budget)}
        mains={mains}
        extras={extras}
        askAddress={link.askAddress}
        cities={CITIES.map((c) => ({ id: c.id, name: c.name }))}
        minDate={addDays(today, 1)}
        maxDate={addDays(today, MAX_DAYS_AHEAD)}
        initial={edit === "1" ? { main: existingMain, extras: link.items.filter((i) => i.product.category === "extra").map((i) => i.product.slug) } : undefined}
        startAt={edit === "1" ? "choose" : "welcome"}
      />
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-kraft-tint">
      <div className="container-page flex h-16 items-center justify-center">
        <Logo compact />
      </div>
      {children}
    </div>
  );
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <section className="container-page max-w-lg py-16 text-center">
      <h1 className="text-[2.2rem]">{title}</h1>
      <p className="mt-3 text-muted">{body}</p>
      <Link href="/" className="btn btn-ghost mt-8">Visit Belinda Blossoms</Link>
    </section>
  );
}
