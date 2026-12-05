import { NextResponse } from "next/server";
import { db, DEMO_PROFILE_ID, hashPin } from "@/lib/store";
import { raiseSilentAlert } from "@/lib/alerts";
import type { UnlockResult } from "@/lib/types";

// Demo: one device-bound profile. Real version: per-device profile token.
export async function POST(req: Request) {
  const { pin } = (await req.json()) as { pin?: string };
  const profile = db.profiles.get(DEMO_PROFILE_ID)!;
  const h = hashPin(String(pin ?? ""));

  if (h === profile.pinHash) {
    return NextResponse.json<UnlockResult>({ result: "ok", profileId: profile.id });
  }

  if (h === profile.duressPinHash) {
    // Someone forced her to open the app → silent alert, harmless decoy screen.
    raiseSilentAlert(profile, "duress_pin");
    return NextResponse.json<UnlockResult>({ result: "decoy" });
  }

  return NextResponse.json<UnlockResult>({ result: "invalid" });
}
