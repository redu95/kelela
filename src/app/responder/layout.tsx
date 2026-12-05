import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PortalShell, { type NavItem } from "@/components/portal/PortalShell";
import { currentOrg, RESPONDER_ROLES, toPublic } from "@/lib/auth";

export const metadata: Metadata = { title: "Kelela – Responder dashboard" };
export const dynamic = "force-dynamic";

const NAV: NavItem[] = [
  { href: "/responder", label: "Alerts & reports", icon: "bell" },
  { href: "/responder/referrals", label: "Referrals", icon: "users" },
];

// Verified partners only: police, One-Stop Centres, legal aid, shelters.
export default async function ResponderLayout({ children }: { children: React.ReactNode }) {
  const acc = await currentOrg();
  if (!acc) redirect("/login?next=/responder");
  if (acc.role === "admin") redirect("/admin");
  if (!RESPONDER_ROLES.includes(acc.role)) redirect("/login");
  return <PortalShell account={toPublic(acc)} nav={NAV}>{children}</PortalShell>;
}
