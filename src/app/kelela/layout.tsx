import type { Metadata } from "next";

// Public awareness site. In production this lives on its OWN domain and never
// mentions the disguised app's name or icon.
export const metadata: Metadata = {
  title: "Kelela – GBV information & support in Ethiopia",
  description: "Free, confidential information on gender-based violence, your rights, events and verified support services in Ethiopia.",
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return children;
}
