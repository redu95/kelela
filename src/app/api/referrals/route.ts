import { NextResponse } from "next/server";
import { requireRole, RESPONDER_ROLES } from "@/lib/auth";
import { audit, db, newId } from "@/lib/store";
import { ACTIVE, canAccessCase, chosenRecipients, findCase, isReceiver, serviceById, toPartner } from "@/lib/referrals";
import type { ConsentRoute, Recipient, Referral, ReferralNeed, ReferralUrgency, ShareField } from "@/lib/types";

const NEEDS: ReferralNeed[] = ["safe_accommodation", "medical", "legal", "counselling", "protection"];
const URGENCIES: ReferralUrgency[] = ["now", "today", "this_week"];
const FIELDS: ShareField[] = ["reference", "area", "abuse_type", "details", "callback_phone", "location"];

// My organisation's referrals: ones we sent, and ones sent to us (only after she consented).
export async function GET() {
  const acc = await requireRole(RESPONDER_ROLES);
  if (!acc) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const outgoing = db.referrals.filter((r) => r.fromOrgId === acc.id);
  const incoming = db.referrals.filter(
    (r) => r.fromOrgId !== acc.id && isReceiver(acc, r) && r.status !== "awaiting_consent" && r.status !== "consent_declined",
  );
  return NextResponse.json({
    incoming: incoming.map((r) => toPartner(r, acc)),
    outgoing: outgoing.map((r) => toPartner(r, acc)),
  });
}

// Create a referral. Consent decides whether it goes out now, waits for her, or is refused.
export async function POST(req: Request) {
  const acc = await requireRole(RESPONDER_ROLES);
  if (!acc) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const b = (await req.json()) as {
    caseKind?: "alert" | "report"; caseId?: string; toServiceId?: string; need?: ReferralNeed; urgency?: ReferralUrgency;
    shareFields?: ShareField[]; consentRoute?: "in_app" | "verbal" | "break_glass"; verbalConfirmed?: boolean; justification?: string;
  };

  if (!b.caseKind || !b.caseId || !canAccessCase(acc, b.caseKind, b.caseId)) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }
  const c = findCase(b.caseKind, b.caseId)!;
  const to = b.toServiceId ? serviceById(b.toServiceId) : undefined;
  if (!to || to.id === acc.serviceId) return NextResponse.json({ error: "Choose another verified organisation." }, { status: 400 });
  if (!b.need || !NEEDS.includes(b.need) || !b.urgency || !URGENCIES.includes(b.urgency)) {
    return NextResponse.json({ error: "Need and urgency are required." }, { status: 400 });
  }
  if (db.referrals.some((r) => r.caseId === c.id && r.toServiceId === to.id && ACTIVE.includes(r.status))) {
    return NextResponse.json({ error: "There is already an active referral to this organisation." }, { status: 409 });
  }
  const shareFields = Array.from(new Set(["reference" as ShareField, ...(b.shareFields ?? []).filter((f) => FIELDS.includes(f))]));

  // ---- Consent ----
  const now = new Date().toISOString();
  let route: ConsentRoute;
  let status: Referral["status"];
  let consent: Referral["consent"];

  if (chosenRecipients(c).includes(to.type as Recipient)) {
    route = "prior_choice"; // she already chose this type of organisation
    status = "sent";
    consent = { route, at: c.createdAt };
  } else if (b.consentRoute === "in_app") {
    // Don't pressure her: no repeat app requests to an organisation she already refused.
    if (db.referrals.some((r) => r.caseId === c.id && r.toServiceId === to.id && ["consent_declined", "withdrawn"].includes(r.status))) {
      return NextResponse.json({ error: "She already said no to this organisation. Only ask again in person." }, { status: 409 });
    }
    if (!c.ownerProfileId) {
      return NextResponse.json({ error: "She can't be asked in the app for this case. Record verbal consent instead." }, { status: 400 });
    }
    route = "in_app";
    status = "awaiting_consent";
    consent = { route };
  } else if (b.consentRoute === "verbal") {
    if (!b.verbalConfirmed) return NextResponse.json({ error: "Confirm that she agreed before sending." }, { status: 400 });
    route = "verbal";
    status = "sent";
    consent = { route, at: now, recordedBy: acc.orgName };
  } else if (b.consentRoute === "break_glass") {
    const why = (b.justification ?? "").trim();
    if (b.urgency !== "now" || why.length < 20) {
      return NextResponse.json({ error: "Emergency sharing needs urgency \"now\" and a written reason (20+ characters)." }, { status: 400 });
    }
    route = "break_glass";
    status = "sent";
    consent = { route, at: now, recordedBy: acc.orgName, justification: why.slice(0, 500) };
  } else {
    return NextResponse.json({ error: "She has not chosen this organisation. Choose how to get her consent." }, { status: 400 });
  }

  const r: Referral = {
    id: newId(), createdAt: now, updatedAt: now,
    caseKind: b.caseKind, caseId: c.id, referenceCode: c.referenceCode,
    fromOrgId: acc.id, fromOrgName: acc.orgName,
    toServiceId: to.id, toServiceName: to.name, toRole: to.type,
    need: b.need, urgency: b.urgency, shareFields, consent, status,
    messages: [], history: [{ at: now, status, by: acc.orgName }],
    ownerProfileId: c.ownerProfileId,
  };
  db.referrals.unshift(r);
  if (!c.leadOrgId) c.leadOrgId = acc.id; // first organisation to act leads the case

  audit(acc.orgName, route === "break_glass" ? `EMERGENCY referral to ${to.name} (no consent)` : `referral to ${to.name} – ${route.replace("_", " ")}`, c.referenceCode);
  return NextResponse.json(toPartner(r, acc));
}
