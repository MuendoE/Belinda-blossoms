import type { Metadata, Viewport } from "next";
import { Caprasimo, Figtree, Kalam } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HideOnGiftPage } from "@/components/HideOnGiftPage";
import { MobileTabBar } from "@/components/NavLinks";
import "./globals.css";

const display = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--font-caprasimo", display: "swap" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const hand = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-kalam", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Belinda Blossoms: flowers delivered across South Africa", template: "%s · Belinda Blossoms" },
  description:
    "Flowers for every feeling, delivered same-day in Johannesburg, Pretoria, Cape Town and Durban. Send a link and let them choose their own bouquet.",
};

export const viewport: Viewport = {
  themeColor: "#1d3a2f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA" className={`${display.variable} ${sans.variable} ${hand.variable}`}>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
          Skip to content
        </a>
        <HideOnGiftPage>
          <Header />
        </HideOnGiftPage>
        <main id="main">{children}</main>
        <HideOnGiftPage>
          <Footer />
          <MobileTabBar />
        </HideOnGiftPage>
      </body>
    </html>
  );
}
