import type { Metadata } from "next";
import Link from "next/link";
import { FlowerArt } from "@/components/FlowerArt";
import { GiftLinkForm } from "@/components/GiftLinkForm";
import { Icon } from "@/components/Icon";
import { getCurrentUser } from "@/lib/auth";
import { FEELINGS, type FeelingId } from "@/lib/catalog";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Let them choose",
  description: "Send a link. They pick the flowers they love without seeing prices. You pay once they've chosen.",
};

type Search = { occasion?: string; recipient?: string; suggest?: string };

export default async function LetThemChoosePage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const params = new URLSearchParams(Object.entries(sp).filter(([, v]) => typeof v === "string") as [string, string][]);
  const returnTo = `/let-them-choose${params.size ? `?${params}` : ""}`;

  const [occasions, recipients] = await Promise.all([
    prisma.occasion.findMany({ orderBy: { sortOrder: "asc" }, select: { slug: true, name: true, feeling: true } }),
    user ? prisma.recipient.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, select: { id: true, name: true, relationship: true } }) : [],
  ]);

  const grouped = (Object.keys(FEELINGS) as FeelingId[]).map((f) => ({
    label: FEELINGS[f].label,
    options: occasions.filter((o) => o.feeling === f).map((o) => ({ value: o.slug, label: o.name })),
  }));

  return (
    <>
      <section>
        <div className="container-page grid gap-10 pt-10 sm:pt-16 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <h1 className="text-[2.75rem] sm:text-[4rem]">Let them choose</h1>
            <p className="mt-4 max-w-xl text-[1.1875rem] leading-relaxed text-ink-soft">
              Send a private link and they pick the flowers they actually want, without ever seeing a price. You see their picks with prices, add delivery, and pay. It still arrives as a surprise.
            </p>
            <ul className="mt-8 space-y-3 text-[0.9375rem] leading-relaxed">
              {[
                ["eyeOff", "They never see prices. Their budget shows as ten petals instead."],
                ["heart", "Their picks and favourite colours are saved, so next time you'll already know."],
                ["truck", "They can add their own address, or you can keep it a surprise."],
              ].map(([icon, text]) => (
                <li key={text} className="flex gap-3">
                  <Icon name={icon as "heart"} className="mt-0.5 size-5 shrink-0 text-protea" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rounded-[2rem] bg-white p-5 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.25),0_0_0_0.5px_rgb(0_0_0/0.05)]">
              <p className="text-[0.8125rem] font-medium text-muted">What they&rsquo;ll see</p>
              <p className="mt-2 text-[1.375rem] font-semibold leading-tight tracking-[-0.025em]">Thandi, Lerato would like to send you flowers</p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { c: "wrap", w: "#F6E4DF", b: [["ranunculus", "#F2735E", 5], ["ranunculus", "#F5C6CF", 3]] },
                  { c: "wrap", w: "#E3ECF2", b: [["agapanthus", "#5B8FD6", 3], ["daisy", "#FFFFFF", 4]] },
                  { c: "pot", w: "#F2F0EA", b: [["orchid", "#FFFFFF", 5]] },
                ].map((art, i) => (
                  <div key={i} className={`aspect-square rounded-xl ${i === 0 ? "bg-protea-tint ring-2 ring-protea" : "bg-mist"}`}>
                    <FlowerArt art={art as never} seed={`preview-${i}`} className="size-full p-1" />
                  </div>
                ))}
              </div>
              <PetalPreview />
            </div>
          </div>
        </div>
      </section>

      <div className="container-page mt-16">
        {user ? (
          <GiftLinkForm
            senderFirstName={user.name.split(" ")[0]}
            recipients={recipients}
            occasionGroups={grouped}
            defaults={{ occasion: sp.occasion, recipientId: sp.recipient }}
          />
        ) : (
          <div className="surface mx-auto max-w-xl p-7 text-center sm:p-10">
            <h2 className="text-[1.875rem]">Sign in to send a choice link</h2>
            <p className="mt-2 text-muted">You need an account so we can show you their choice and let you pay for it. It takes a minute.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href={`/register?next=${encodeURIComponent(returnTo)}`} className="btn btn-primary">Create an account</Link>
              <Link href={`/login?next=${encodeURIComponent(returnTo)}`} className="btn btn-ghost">Sign in</Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function PetalPreview() {
  return (
    <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-mist px-3 py-2.5">
      <span className="text-[0.875rem] font-medium">Gift allowance</span>
      <span className="flex gap-0.5" aria-label="7 of 10 petals used">
        {Array.from({ length: 10 }, (_, i) => (
          <svg key={i} viewBox="0 0 10 16" className="h-4 w-2.5" aria-hidden="true">
            <path d="M5 1C8 5 8 11 5 15 2 11 2 5 5 1Z" fill={i < 7 ? "#c9285f" : "none"} stroke="#c9285f" strokeWidth="1.2" />
          </svg>
        ))}
      </span>
    </div>
  );
}
