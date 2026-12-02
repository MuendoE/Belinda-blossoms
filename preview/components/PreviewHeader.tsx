import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { NavLinks } from "@/components/NavLinks";
import { REPO_URL } from "./links";

/** The shop's header without search, sign-in or cart, plus a preview notice. */
export function PreviewHeader() {
  return (
    <header className="sticky top-0 z-40">
      <div className="bg-ink text-white">
        <div className="container-page flex min-h-9 items-center justify-center gap-x-3 py-1.5 text-center text-[0.8rem] sm:text-sm">
          <span>
            <span className="font-semibold">Preview:</span> browse the shop. Ordering, accounts and payments are switched off here.
          </span>
          <Link href="/about-preview" className="hidden shrink-0 underline underline-offset-2 sm:inline">
            About this preview
          </Link>
        </div>
      </div>
      <div className="border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="container-page flex h-16 items-center gap-4">
          <Logo />
          <NavLinks />
          <div className="ml-auto flex items-center gap-2">
            <span className="rounded-full bg-pollen-tint px-3 py-1 text-xs font-bold">Preview</span>
            <a href={REPO_URL} className="grid size-11 place-items-center rounded-full hover:bg-mist" aria-label="Source code on GitHub">
              <Icon name="link" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
