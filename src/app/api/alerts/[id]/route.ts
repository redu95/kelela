import { NextResponse } from "next/server";
import { audit, db } from "@/lib/store";
import { requireRole, RESPONDER_ROLES } from "@/lib/auth";
import type { AlertStatus, Recipient } from "@/lib/types";

const STATUSES: AlertStatus[] = ["new", "acknowledged", "dispatched", "closed"];

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const acc = await requireRole(RESPONDER_ROLES);
  if (!acc) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const { status } = (await req.json()) as { status?: AlertStatus };
  const alert = db.alerts.find((a) => a.id === id);
  if (!alert || !status || !STATUSES.includes(status) || !alert.recipients.includes(acc.role as Recipient)) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  alert.status = status;
  if (!alert.leadOrgId && status !== "new") alert.leadOrgId = acc.id; // first to act leads the case
  audit(acc.orgName, `alert → ${status}`, alert.referenceCode);
  if (status === "closed") delete alert.location; // data minimisation once handled
  const { ownerProfileId: _hidden, ...safe } = alert;
  return NextResponse.json({ ...safe, leadOrgName: alert.leadOrgId ? db.orgs.get(alert.leadOrgId)?.orgName : undefined });
}
