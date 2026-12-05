import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PortalShell, { type NavItem } from "@/components/portal/PortalShell";
import { currentOrg, toPublic } from "@/lib/auth";

export const metadata: Metadata = { title: "Kelela – Admin" };
export const dynamic = "force-dynamic";

const NAV: NavItem[] = [
  { href: "/admin", label: "Overview", icon: "dashboard" },
  { href: "/admin/professionals", label: "Experts", icon: "stethoscope" },
  { href: "/admin/events", label: "Events & posts", icon: "calendar" },
  { href: "/admin/organisations", label: "Partner accounts", icon: "org" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const acc = await currentOrg();
  if (!acc) redirect("/login?next=/admin");
  if (acc.role !== "admin") redirect("/responder");
  return <PortalShell account={toPublic(acc)} nav={NAV}>{children}</PortalShell>;
}
