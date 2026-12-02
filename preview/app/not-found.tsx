import Link from "next/link";

export default function PreviewNotFound() {
  return (
    <div className="container-page max-w-2xl pt-16 text-center">
      <h1 className="text-[2.4rem]">We couldn&rsquo;t find that page</h1>
      <p className="mt-3 text-muted">It may not be part of this browse-only preview.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">Home</Link>
        <Link href="/shop" className="btn btn-ghost">Shop</Link>
      </div>
    </div>
  );
}
