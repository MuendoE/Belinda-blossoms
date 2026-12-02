import type { Metadata, Viewport } from "next";
import { Caprasimo, Figtree, Kalam } from "next/font/google";
import { Footer } from "@/components/Footer";
import { MobileTabBar } from "@/components/NavLinks";
import { PreviewHeader } from "../components/PreviewHeader";
import "./preview.css";

const display = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--font-caprasimo", display: "swap" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const hand = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-kalam", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Belinda Blossoms (preview): flowers delivered across South Africa", template: "%s · Belinda Blossoms preview" },
  description: "A browse-only preview of the Belinda Blossoms florist storefront for South Africa.",
};

export const viewport: Viewport = {
  themeColor: "#1d3a2f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA" className={`${display.variable} ${sans.variable} ${hand.variable}`}>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
          Skip to content
        </a>
        <PreviewHeader />
        <main id="main">{children}</main>
        <Footer />
        <MobileTabBar />
      </body>
    </html>
  );
}
