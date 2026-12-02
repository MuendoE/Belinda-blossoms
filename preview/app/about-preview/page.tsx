import type { Metadata } from "next";
import Link from "next/link";
import { REPO_URL } from "../../components/links";

export const metadata: Metadata = { title: "About this preview" };

export default function AboutPreview() {
  return (
    <div className="container-page max-w-3xl pt-10 sm:pt-16">
      <h1 className="text-[2.75rem] sm:text-[4rem]">About this preview</h1>
      <p className="mt-4 text-[1.1875rem] leading-relaxed text-ink-soft">
        This is a browse-only copy of the Belinda Blossoms storefront, published as static pages on GitHub Pages.
      </p>

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        <section className="surface p-6">
          <h2 className="font-sans text-[1.0625rem] font-semibold tracking-[-0.015em]">What you can do here</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[0.9375rem] text-ink-soft marker:text-protea">
            <li>Browse and filter the whole shop</li>
            <li>See every product, with prices, extras and delivery details</li>
            <li>Explore 27 occasions and their curated packages</li>
            <li>Read the seasonal flower guide for South Africa</li>
            <li>See how &ldquo;Let them choose&rdquo; works</li>
          </ul>
        </section>
        <section className="surface p-6">
          <h2 className="font-sans text-[1.0625rem] font-semibold tracking-[-0.015em]">What needs the full app</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[0.9375rem] text-ink-soft marker:text-muted">
            <li>Cart, checkout and PayFast payments</li>
            <li>Accounts, member discounts, saved recipients and reminders</li>
            <li>Sending and answering choice links</li>
            <li>The studio&rsquo;s order board and catalogue admin</li>
          </ul>
        </section>
      </div>

      <p className="mt-8 text-[1.0625rem] leading-relaxed text-muted">
        Those parts need a server and a database, which GitHub Pages doesn&rsquo;t provide. The preview is rebuilt from the shop&rsquo;s catalogue
        every time the code changes, and weekly so the seasonal picks stay current. Product photos are free-licence images from Unsplash.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/shop" className="btn btn-primary">Browse the shop</Link>
        <a href={REPO_URL} className="btn btn-ghost">Code and setup on GitHub</a>
      </div>
    </div>
  );
}
