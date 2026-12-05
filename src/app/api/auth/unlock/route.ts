import { NextResponse } from "next/server";
import { profileByDevice } from "@/lib/store";
import { verifyPassword } from "@/lib/password";
import { raiseSilentAlert } from "@/lib/alerts";
import type { UnlockResult } from "@/lib/types";

// Unlock = the random key stored on her device + her PIN. No username, no email, no phone.
export async function POST(req: Request) {
  const { pin, deviceKey } = (await req.json()) as { pin?: string; deviceKey?: string };
  const profile = profileByDevice(deviceKey);
  if (!profile) return NextResponse.json<UnlockResult>({ result: "unknown_device" });

  const p = String(pin ?? "");
  if (verifyPassword(p, profile.pinHash)) {
    return NextResponse.json<UnlockResult>({ result: "ok", profileId: profile.id });
  }
  if (verifyPassword(p, profile.duressPinHash)) {
    // Someone forced her to open the app → silent alert, harmless decoy screen.
    raiseSilentAlert(profile, "duress_pin");
    return NextResponse.json<UnlockResult>({ result: "decoy" });
  }
  return NextResponse.json<UnlockResult>({ result: "invalid" });
}
