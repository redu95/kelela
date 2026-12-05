import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

// Self-hosted by Next.js at build time – no request to Google from her phone.
const outfit = Outfit({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-outfit", display: "swap" });

// Neutral identity: to anyone looking, this is just a cycle calendar.
export const metadata: Metadata = {
  title: "Chereka – Cycle Calendar",
  description: "A simple cycle calendar.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fdf7fd",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
