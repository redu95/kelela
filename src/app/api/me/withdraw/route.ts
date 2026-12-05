import { NextResponse } from "next/server";
import { audit, db } from "@/lib/store";
import { ACTIVE, myCases, setStatus } from "@/lib/referrals";

// Survivor withdraws consent: the receiving organisation loses access immediately.
export async function POST(req: Request) {
  const { profileId, referralId } = (await req.json()) as { profileId?: string; referralId?: string };
  const r = db.referrals.find((x) => x.id === referralId);
  if (!profileId || !r || r.ownerProfileId !== profileId || !ACTIVE.includes(r.status)) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  setStatus(r, "withdrawn", "Survivor");
  audit("Survivor", `consent withdrawn from ${r.toServiceName}`, r.referenceCode);
  return NextResponse.json(myCases(profileId));
}
