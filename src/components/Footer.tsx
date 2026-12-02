import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-white pb-24 lg:pb-0">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="max-w-xs">
          <Logo compact />
          <p className="mt-3 text-sm text-muted">
            Flowers arranged by hand in our Rosebank studio and delivered across South Africa. Prices include VAT.
          </p>
        </div>
        <div>
          <h2 className="font-sans text-sm font-bold">Shop</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link href="/shop?category=bouquet" className="hover:text-ink">Bouquets</Link></li>
            <li><Link href="/shop?category=plant" className="hover:text-ink">Plants</Link></li>
            <li><Link href="/shop?category=hamper" className="hover:text-ink">Hampers</Link></li>
            <li><Link href="/occasions/sympathy" className="hover:text-ink">Sympathy and funerals</Link></li>
            <li><Link href="/seasonal" className="hover:text-ink">In season now</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-bold">Sending</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link href="/let-them-choose" className="hover:text-ink">Let them choose</Link></li>
            <li><Link href="/delivery" className="hover:text-ink">Delivery options and areas</Link></li>
            <li><Link href="/account" className="hover:text-ink">Your account</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-bold">Studio</h2>
          <p className="mt-3 text-sm text-muted">
            Open Monday to Saturday, 8am to 6pm.
            <br />
            Same-day orders close at 2pm.
          </p>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">© {new Date().getFullYear()} Belinda Blossoms</div>
    </footer>
  );
}
