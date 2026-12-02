"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/occasions", label: "Occasions" },
  { href: "/seasonal", label: "In season" },
  { href: "/let-them-choose", label: "Let them choose" },
  { href: "/delivery", label: "Delivery" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="ml-4 hidden lg:block">
      <ul className="flex items-center gap-1">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={isActive(pathname, l.href) ? "page" : undefined}
              className="whitespace-nowrap rounded-full px-3 py-2 text-[0.95rem] font-medium text-ink/80 hover:text-ink aria-[current=page]:bg-sage aria-[current=page]:text-ink"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/shop", label: "Shop", icon: "flower" },
  { href: "/occasions", label: "Occasions", icon: "heart" },
  { href: "/let-them-choose", label: "Let them choose", icon: "link" },
  { href: "/account", label: "Account", icon: "user" },
];

/** Bottom tab bar on phones. */
export function MobileTabBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/g/")) return null; // the recipient's page stays distraction-free
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <ul className="grid grid-cols-5">
        {TABS.map((t) => {
          const active = isActive(pathname, t.href);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[0.68rem] font-semibold leading-tight ${active ? "text-protea" : "text-muted"}`}
              >
                <Icon name={t.icon} className="size-[1.35rem]" strokeWidth={active ? 2.2 : 1.8} />
                <span className="text-center">{t.label === "Let them choose" ? "Let them pick" : t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
