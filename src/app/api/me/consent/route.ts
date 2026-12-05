import { NextResponse } from "next/server";
import { audit, db } from "@/lib/store";
import { myCases, setStatus } from "@/lib/referrals";

// Survivor answers a consent request: yes → referral is sent; no → it never reaches them.
export async function POST(req: Request) {
  const { profileId, referralId, decision } = (await req.json()) as { profileId?: string; referralId?: string; decision?: "yes" | "no" };
  const r = db.referrals.find((x) => x.id === referralId);
  if (!profileId || !r || r.ownerProfileId !== profileId || r.status !== "awaiting_consent" || !decision) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  if (decision === "yes") {
    r.consent = { route: "in_app", at: new Date().toISOString() };
    setStatus(r, "sent", "Survivor");
  } else {
    setStatus(r, "consent_declined", "Survivor");
  }
  audit("Survivor", decision === "yes" ? "consent given in app" : "consent declined in app", r.referenceCode);
  return NextResponse.json(myCases(profileId));
}
