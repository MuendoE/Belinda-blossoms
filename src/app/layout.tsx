import type { Metadata, Viewport } from "next";
import { Inter, Kalam } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HideOnGiftPage } from "@/components/HideOnGiftPage";
import { MobileTabBar } from "@/components/NavLinks";
import { RouteTransition } from "@/components/RouteTransition";
import "./globals.css";

// San Francisco is used on Apple devices; Inter stands in everywhere else.
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Handwriting appears only on message cards, where it stands for a real handwritten card.
const hand = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-kalam", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Belinda Blossoms: flowers delivered across South Africa", template: "%s · Belinda Blossoms" },
  description:
    "Flowers for every feeling, delivered same-day in Johannesburg, Pretoria, Cape Town and Durban. Send a link and let them choose their own bouquet.",
};

export const viewport: Viewport = {
  themeColor: "#f5f5f7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA" data-scroll-behavior="smooth" className={`${sans.variable} ${hand.variable}`}>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
          Skip to content
        </a>
        <HideOnGiftPage>
          <Header />
        </HideOnGiftPage>
        <RouteTransition>
          <main id="main">{children}</main>
          <HideOnGiftPage>
            <Footer />
          </HideOnGiftPage>
        </RouteTransition>
        <HideOnGiftPage>
          <MobileTabBar />
        </HideOnGiftPage>
      </body>
    </html>
  );
}
