import Link from "next/link";

export default function PreviewNotFound() {
  return (
    <div className="container-page max-w-2xl pt-20 text-center sm:pt-28">
      <h1 className="text-[2.75rem] sm:text-[4rem]">We couldn&rsquo;t find that page</h1>
      <p className="mt-4 text-[1.1875rem] leading-relaxed text-ink-soft">It may not be part of this browse-only preview.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary btn-lg">Home</Link>
        <Link href="/shop" className="btn btn-ghost btn-lg">Shop</Link>
      </div>
    </div>
  );
}
