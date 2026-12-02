import Link from "next/link";
import { Logo } from "./Logo";

const COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: "Shop",
    links: [
      ["Bouquets", "/shop?category=bouquet"],
      ["Plants", "/shop?category=plant"],
      ["Hampers", "/shop?category=hamper"],
      ["Sympathy and funerals", "/occasions/sympathy"],
      ["In season now", "/seasonal"],
    ],
  },
  {
    title: "Sending",
    links: [
      ["Let them choose", "/let-them-choose"],
      ["Delivery options and areas", "/delivery"],
      ["Your account", "/account"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="site-footer mt-24 pb-28 text-[0.8125rem] text-muted lg:pb-0">
      <div className="container-page">
        <div className="grid gap-10 border-t border-black/[0.08] py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="max-w-xs">
            <Logo compact />
            <p className="mt-3 leading-relaxed">
              Flowers arranged by hand in our Rosebank studio and delivered across South Africa. Prices include VAT.
            </p>
          </div>
          {COLUMNS.map((c) => (
            <div key={c.title}>
              <h2 className="font-sans text-[0.8125rem] font-semibold tracking-normal text-ink">{c.title}</h2>
              <ul className="mt-3 space-y-2.5">
                {c.links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="transition-colors hover:text-ink">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="font-sans text-[0.8125rem] font-semibold tracking-normal text-ink">Studio</h2>
            <p className="mt-3 leading-relaxed">
              Open Monday to Saturday, 8am to 6pm.
              <br />
              Same-day orders close at 2pm.
            </p>
          </div>
        </div>
        <div className="border-t border-black/[0.08] py-5">© {new Date().getFullYear()} Belinda Blossoms</div>
      </div>
    </footer>
  );
}
