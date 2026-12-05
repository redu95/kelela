import { NextResponse } from "next/server";
import { requireRole, RESPONDER_ROLES } from "@/lib/auth";
import { db, locationExpiry, newId, withoutExpiredLocation } from "@/lib/store";
import { nearestServices, regionCenter } from "@/lib/geo";
import type { Alert, GeoPoint, Recipient } from "@/lib/types";

const RECIPIENTS: Recipient[] = ["police", "one_stop_centre", "legal_aid", "shelter", "trusted_contact"];

// SOS button
export async function POST(req: Request) {
  const b = (await req.json()) as {
    regionId?: string;
    recipients?: Recipient[];
    location?: GeoPoint & { precision: "exact" | "region" };
  };
  if (!b.regionId) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const recipients = (b.recipients ?? []).filter((r) => RECIPIENTS.includes(r));
  const location = b.location ?? { ...regionCenter(b.regionId), precision: "region" as const };
  const assigned = nearestServices(location, recipients, 1)[0];

  const alert: Alert = {
    id: newId(),
    createdAt: new Date().toISOString(),
    trigger: "sos_button",
    regionId: b.regionId,
    location,
    expiresAt: locationExpiry(),
    recipients,
    assignedServiceId: assigned?.id,
    status: "new",
  };
  db.alerts.unshift(alert);
  console.info(JSON.stringify({ event: "alert_created", alert_id: alert.id, trigger: alert.trigger }));
  return NextResponse.json({ id: alert.id, assignedService: assigned });
}

// Responder dashboard polling. Signed-in partners only; each sees ONLY what
// the survivor chose to share with their type of organisation.
export async function GET() {
  const acc = await requireRole(RESPONDER_ROLES);
  if (!acc) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const as = acc.role as Recipient;
  const alerts = db.alerts.filter((a) => a.recipients.includes(as)).map(withoutExpiredLocation);
  const reports = db.reports
    .filter((r) => r.shareWith.includes(as))
    .map(({ profileId: _hidden, ...r }) => r); // responders never see the profile link
  return NextResponse.json({ alerts, reports });
}
