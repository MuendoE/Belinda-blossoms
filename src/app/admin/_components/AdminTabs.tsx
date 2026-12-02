"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Orders", match: (p: string) => p === "/admin" || p.startsWith("/admin/orders") || p.startsWith("/admin/dockets") },
  { href: "/admin/products", label: "Products", match: (p: string) => p.startsWith("/admin/products") },
  { href: "/admin/gift-links", label: "Choice links", match: (p: string) => p.startsWith("/admin/gift-links") },
];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Studio" className="scroll-row -mx-4 mt-6 border-b border-line px-4 sm:mx-0 sm:px-0">
      {TABS.map((t) => {
        const active = t.match(pathname);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px border-b-[3px] px-3 pb-3 pt-1 text-[0.95rem] font-semibold ${active ? "border-protea text-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
