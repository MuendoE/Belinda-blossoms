"use client";

import { usePathname } from "next/navigation";

/** The recipient's gift-link page is distraction-free: no shop chrome. */
export function HideOnGiftPage({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/g/")) return null;
  return <>{children}</>;
}
