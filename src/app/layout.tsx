import type { Metadata, Viewport } from "next";
import { Outfit, Playfair_Display } from "next/font/google";
import "./globals.css";

// Self-hosted by Next.js at build time – no request to Google from her phone.
const outfit = Outfit({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-outfit", display: "swap" });
// Display serif for the big KELELA wordmark on the public site.
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["700", "900"], variable: "--font-playfair", display: "swap" });

// Default = the public awareness site at "/". The disguised app (/kelela) overrides this
// with its neutral calendar title in app/kelela/layout.tsx.
export const metadata: Metadata = {
  title: "Kelela – GBV information & support in Ethiopia",
  description: "Free, confidential information on gender-based violence, your rights, events and verified support services in Ethiopia.",
  referrer: "no-referrer",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fdf7fd",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${playfair.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
