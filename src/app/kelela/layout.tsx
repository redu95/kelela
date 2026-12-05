import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";

// Display serif for the big KELELA wordmark (public site only).
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["700", "900"], variable: "--font-playfair", display: "swap" });

// Public awareness site. In production this lives on its OWN domain and never
// mentions the disguised app's name or icon.
export const metadata: Metadata = {
  title: "Kelela – GBV information & support in Ethiopia",
  description: "Free, confidential information on gender-based violence, your rights, events and verified support services in Ethiopia.",
  icons: { icon: "/brand/kelela-mark.png" },
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className={playfair.variable}>{children}</div>;
}
