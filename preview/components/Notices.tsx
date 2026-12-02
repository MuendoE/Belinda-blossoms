import Link from "next/link";
import { Icon } from "@/components/Icon";
import { REPO_URL } from "./links";

/** Stands in for "Add to cart" on product and package pages. */
export function OrderingOff({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return <span className="rounded-full bg-black/[0.055] px-3.5 py-2 text-[0.875rem] font-medium text-muted">Preview only</span>;
  }
  return (
    <div className="surface mt-8 flex gap-3.5 p-5 text-[0.9375rem] leading-relaxed">
      <Icon name="lock" className="mt-0.5 size-5 shrink-0 text-protea" />
      <p>
        <span className="font-semibold">Ordering is switched off in this preview.</span> In the full shop you&rsquo;d add extras, choose
        delivery and pay securely with PayFast.{" "}
        <Link href="/about-preview" className="link">About this preview</Link>
      </p>
    </div>
  );
}

/** Full-page notice for parts of the shop that need a server (cart, accounts). */
export function NotInPreview({ title, body }: { title: string; body: string }) {
  return (
    <div className="container-page max-w-2xl pt-16 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-white">
        <Icon name="lock" className="size-7 text-protea" />
      </span>
      <h1 className="mt-5 text-[2.25rem] sm:text-[3rem]">{title}</h1>
      <p className="mt-3 text-[1.0625rem] leading-relaxed text-muted">{body}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-primary">Browse the shop</Link>
        <a href={REPO_URL} className="btn btn-ghost">See the code on GitHub</a>
      </div>
    </div>
  );
}
