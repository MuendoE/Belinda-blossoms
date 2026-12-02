import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = {
  title: "Let them choose",
  description: "Send a private link: they pick the flowers they want without seeing prices, and you pay once they've chosen.",
};

const STEPS = [
  {
    title: "Set it up",
    body: "Choose who it's for, the occasion, a budget band, what they may pick from (flowers, plants, hampers, little extras), a message, and whether to ask for their delivery address.",
  },
  {
    title: "Share the private link",
    body: "Send it on WhatsApp, SMS or email. The link is unguessable and expires when you choose.",
  },
  {
    title: "They choose, without prices",
    body: "They see your message and a catalogue that fits your budget. The budget shows as ten petals and each gift costs a few petals, so if the petals fit, the real total fits too. Prices never reach their browser.",
  },
  {
    title: "You review and send",
    body: "Their picks, address, preferred date and favourite colours come back to you with prices. You check out, and their link says the flowers are on their way.",
  },
];

export default function PreviewLetThemChoose() {
  return (
    <div className="container-page max-w-4xl pt-10 sm:pt-16">
      <h1 className="text-[2.75rem] sm:text-[4rem]">Let them choose</h1>
      <p className="mt-4 max-w-2xl text-[1.1875rem] leading-relaxed text-ink-soft">
        A private link that lets the person you&rsquo;re spoiling pick their own flowers, without ever seeing what you&rsquo;re spending.
      </p>

      <ol className="mt-12 grid gap-3 sm:grid-cols-2">
        {STEPS.map((s, i) => (
          <li key={s.title} className="surface flex gap-4 p-6">
            <span className="w-5 shrink-0 text-[1.0625rem] font-semibold text-protea tabular-nums">{i + 1}</span>
            <div>
              <h2 className="font-sans text-[1.0625rem] font-semibold tracking-[-0.015em]">{s.title}</h2>
              <p className="mt-1 text-[0.9375rem] leading-relaxed text-muted">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <p className="surface mt-3 flex gap-3.5 p-5 text-[0.9375rem] leading-relaxed">
        <Icon name="heart" className="size-5 shrink-0 text-protea" />
        <span>Their colours and flowers are saved to your address book, so the next suggestion for them is even closer.</span>
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/occasions" transitionTypes={["push"]} className="btn btn-primary btn-lg">Browse occasions</Link>
        <Link href="/about-preview" transitionTypes={["push"]} className="btn btn-ghost btn-lg">Why can&rsquo;t I send one here?</Link>
      </div>
    </div>
  );
}
