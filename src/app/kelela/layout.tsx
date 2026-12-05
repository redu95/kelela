import type { Metadata } from "next";

// The disguised survivor app. To anyone looking, it's just a cycle calendar.
// ⚠️ The path "/kelela" appears in browser history – for a real pilot move this route to a
// neutral path (e.g. /calendar) or its own neutral domain.
export const metadata: Metadata = {
  title: "Chereka – Cycle Calendar",
  description: "A simple cycle calendar.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function SurvivorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
