import { NextResponse } from "next/server";
import { requireRole, RESPONDER_ROLES } from "@/lib/auth";
import { audit, db } from "@/lib/store";
import { isReceiver, setStatus, toPartner } from "@/lib/referrals";
import type { ReferralStatus } from "@/lib/types";

type Action = "accept" | "decline" | "arrived" | "close";

// Who may do what:
//   receiver: accept / decline (from sent), arrived (from accepted)
//   sender or receiver: close (from sent / accepted / arrived)
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const acc = await requireRole(RESPONDER_ROLES);
  if (!acc) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const { action, reason } = (await req.json()) as { action?: Action; reason?: string };
  const r = db.referrals.find((x) => x.id === id);
  if (!r) return NextResponse.json({ error: "not found" }, { status: 404 });

  const sender = r.fromOrgId === acc.id;
  const receiver = isReceiver(acc, r) && r.status !== "awaiting_consent" && r.status !== "consent_declined";
  if (!sender && !receiver) return NextResponse.json({ error: "not found" }, { status: 404 });

  const rules: Record<Action, { who: boolean; from: ReferralStatus[]; to: ReferralStatus }> = {
    accept: { who: receiver, from: ["sent"], to: "accepted" },
    decline: { who: receiver, from: ["sent"], to: "declined" },
    arrived: { who: receiver, from: ["accepted"], to: "arrived" },
    close: { who: sender || receiver, from: ["awaiting_consent", "sent", "accepted", "arrived"], to: "closed" },
  };
  const rule = action ? rules[action] : undefined;
  if (!rule || !rule.who || !rule.from.includes(r.status)) {
    return NextResponse.json({ error: "That action isn't possible right now." }, { status: 400 });
  }
  if (action === "decline") r.declineReason = (reason ?? "No reason given").slice(0, 120);
  setStatus(r, rule.to, acc.orgName);
  audit(acc.orgName, `referral ${rule.to}${action === "decline" ? ` (${r.declineReason})` : ""}`, r.referenceCode);
  return NextResponse.json(toPartner(r, acc));
}
