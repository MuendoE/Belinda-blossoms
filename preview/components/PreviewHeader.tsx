import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { NavLinks } from "@/components/NavLinks";
import { REPO_URL } from "./links";

/** The shop's header without search, sign-in or cart, plus a preview notice. */
export function PreviewHeader() {
  return (
    <>
      <div className="bg-white text-[0.8125rem] text-ink-soft">
        <div className="container-page flex min-h-9 items-center justify-center gap-x-3 py-2 text-center">
          <span>Preview: browse the shop. Ordering, accounts and payments are switched off here.</span>
          <Link href="/about-preview" className="link hidden shrink-0 sm:inline">
            About this preview
          </Link>
        </div>
      </div>
      <header className="glass sticky top-0 z-40 border-b border-black/[0.07]" style={{ viewTransitionName: "site-header" }}>
        <div className="container-page flex h-[3.25rem] items-center gap-4">
          <Logo />
          <NavLinks />
          <div className="ml-auto flex items-center gap-1">
            <span className="rounded-full bg-black/[0.055] px-2.5 py-1 text-[0.75rem] font-medium text-ink-soft">Preview</span>
            <a href={REPO_URL} className="press grid size-11 place-items-center rounded-full text-ink/85 hover:bg-black/[0.05]" aria-label="Source code on GitHub">
              <Icon name="link" className="size-[1.3rem]" />
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
