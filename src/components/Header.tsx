import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { cartCount } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { firstName } from "@/lib/format";
import { DeliveryStrip } from "./DeliveryStrip";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";

export async function Header() {
  const [user, count] = await Promise.all([getCurrentUser(), cartCount()]);
  const unread = user ? await prisma.notification.count({ where: { userId: user.id, read: false } }) : 0;

  return (
    <header className="sticky top-0 z-40">
      <DeliveryStrip />
      <div className="border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="container-page flex h-16 items-center gap-4">
          <Logo />
          <NavLinks />
          <div className="ml-auto flex items-center gap-1">
            <form action="/shop" className="relative hidden xl:block" role="search">
              <label htmlFor="header-search" className="sr-only">
                Search flowers and gifts
              </label>
              <input
                id="header-search"
                name="q"
                type="search"
                placeholder="Search roses, proteas…"
                className="h-10 w-52 rounded-full border border-line bg-mist pl-9 pr-3 text-sm focus:border-ink focus:outline-none"
              />
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            </form>
            <Link href="/shop?focus=search" className="grid size-11 place-items-center rounded-full hover:bg-mist xl:hidden" aria-label="Search">
              <Icon name="search" />
            </Link>
            {user && (
              <Link href="/account#notifications" className="relative grid size-11 place-items-center rounded-full hover:bg-mist" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
                <Icon name="bell" />
                {unread > 0 && <span className="absolute right-2 top-2 grid min-w-4 place-items-center rounded-full bg-protea px-1 text-[0.65rem] font-bold leading-4 text-white">{unread}</span>}
              </Link>
            )}
            <Link
              href={user ? "/account" : "/login"}
              className="hidden h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold hover:bg-mist lg:flex"
            >
              <Icon name="user" />
              {user ? firstName(user.name) : "Sign in"}
            </Link>
            <Link href="/cart" className="relative grid size-11 place-items-center rounded-full hover:bg-mist" aria-label={count ? `Cart, ${count} item${count === 1 ? "" : "s"}` : "Cart"}>
              <Icon name="bag" />
              {count > 0 && <span className="absolute right-1.5 top-1.5 grid min-w-4.5 place-items-center rounded-full bg-ink px-1 text-[0.68rem] font-bold leading-[1.125rem] text-white">{count}</span>}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
