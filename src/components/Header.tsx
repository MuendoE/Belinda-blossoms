import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { cartCount } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { firstName } from "@/lib/format";
import { DeliveryStrip } from "./DeliveryStrip";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";

const iconButton = "press relative grid size-11 place-items-center rounded-full text-ink/85 transition-colors hover:bg-black/[0.05] hover:text-ink";

export async function Header() {
  const [user, count] = await Promise.all([getCurrentUser(), cartCount()]);
  const unread = user ? await prisma.notification.count({ where: { userId: user.id, read: false } }) : 0;

  return (
    <>
      <DeliveryStrip />
      <header className="glass sticky top-0 z-40 border-b border-black/[0.07]" style={{ viewTransitionName: "site-header" }}>
        <div className="container-page flex h-[3.25rem] items-center gap-4">
          <Logo />
          <NavLinks />
          <div className="ml-auto flex items-center">
            <form action="/shop" className="relative mr-1 hidden xl:block" role="search">
              <label htmlFor="header-search" className="sr-only">
                Search flowers and gifts
              </label>
              <input
                id="header-search"
                name="q"
                type="search"
                placeholder="Search"
                className="h-9 w-48 rounded-full bg-black/[0.055] pl-9 pr-3 text-[0.9375rem] transition-[width,background-color,box-shadow] duration-300 ease-[var(--ease-ios)] placeholder:text-muted focus:w-64 focus:bg-white focus:shadow-[0_0_0_4px_rgb(201_40_95/0.14)] focus:outline-none"
              />
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            </form>
            <Link href="/shop?focus=search" className={`${iconButton} xl:hidden`} aria-label="Search">
              <Icon name="search" className="size-[1.3rem]" />
            </Link>
            {user && (
              <Link href="/account#notifications" className={iconButton} aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
                <Icon name="bell" className="size-[1.3rem]" />
                {unread > 0 && <span className="absolute right-2 top-2 grid min-w-4 place-items-center rounded-full bg-protea px-1 text-[0.625rem] font-semibold leading-4 text-white">{unread}</span>}
              </Link>
            )}
            <Link
              href={user ? "/account" : "/login"}
              className="press hidden h-11 items-center gap-1.5 rounded-full px-3 text-[0.9375rem] text-ink/85 transition-colors hover:bg-black/[0.05] hover:text-ink lg:flex"
            >
              <Icon name="user" className="size-[1.3rem]" />
              {user ? firstName(user.name) : "Sign in"}
            </Link>
            <Link href="/cart" className={iconButton} aria-label={count ? `Cart, ${count} item${count === 1 ? "" : "s"}` : "Cart"}>
              <Icon name="bag" className="size-[1.3rem]" />
              {count > 0 && <span className="absolute right-1 top-1.5 grid min-w-[1.125rem] place-items-center rounded-full bg-protea px-1 text-[0.6875rem] font-semibold leading-[1.125rem] text-white">{count}</span>}
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
