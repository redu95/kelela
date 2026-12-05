import { NextResponse } from "next/server";
import { db } from "@/lib/store";
import { myCases } from "@/lib/referrals";

// Survivor: her own cases, who is involved, and pending consent requests.
// Demo identity = profileId from the unlocked app. Production: device-bound session token.
export async function GET(req: Request) {
  const profileId = new URL(req.url).searchParams.get("profileId") ?? "";
  if (!db.profiles.has(profileId)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(myCases(profileId));
}
