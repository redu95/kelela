import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/store";
import type { AdminStats } from "@/lib/types";

// Admin sees COUNTS only – never case details (least privilege).
export async function GET() {
  if (!(await requireRole(["admin"]))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const today = new Date().toISOString().slice(0, 10);
  const stats: AdminStats = {
    alertsOpen: db.alerts.filter((a) => a.status !== "closed").length,
    alertsTotal: db.alerts.length,
    reportsTotal: db.reports.length,
    professionalsVerified: db.professionals.filter((p) => p.status === "verified").length,
    professionalsPending: db.professionals.filter((p) => p.status === "pending").length,
    upcomingEvents: db.posts.filter((p) => p.kind === "event" && (p.date ?? "") >= today).length,
    orgAccounts: [...db.orgs.values()].filter((o) => o.role !== "admin").length,
    referralsOpen: db.referrals.filter((r) => ["awaiting_consent", "sent", "accepted", "arrived"].includes(r.status)).length,
    breakGlass: db.referrals.filter((r) => r.consent.route === "break_glass").length,
  };
  return NextResponse.json(stats);
}
