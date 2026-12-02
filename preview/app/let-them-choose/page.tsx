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
    <div className="container-page max-w-4xl pt-10">
      <p className="hand text-xl text-protea-deep">Not sure what they&rsquo;d love?</p>
      <h1 className="mt-1 text-[2.5rem] sm:text-[3.2rem]">Let them choose</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink/80">
        A private link that lets the person you&rsquo;re spoiling pick their own flowers, without ever seeing what you&rsquo;re spending.
      </p>

      <ol className="mt-10 grid gap-4 sm:grid-cols-2">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-4 rounded-[var(--radius-card)] bg-white p-5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink font-[family-name:var(--font-display)] text-white">{i + 1}</span>
            <div>
              <h2 className="font-sans text-lg font-bold">{s.title}</h2>
              <p className="mt-1 text-sm text-muted">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-6 flex gap-3 rounded-2xl gift-tag p-4 text-sm">
        <Icon name="heart" className="size-5 shrink-0 text-protea" />
        <span>Their colours and flowers are saved to your address book, so the next suggestion for them is even closer.</span>
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/occasions" className="btn btn-primary">Browse occasions</Link>
        <Link href="/about-preview" className="btn btn-ghost">Why can&rsquo;t I send one here?</Link>
      </div>
    </div>
  );
}
