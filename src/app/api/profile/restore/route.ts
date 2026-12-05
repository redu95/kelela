import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { audit, db, sha256 } from "@/lib/store";
import { verifyPassword } from "@/lib/password";

const failures = new Map<string, { count: number; until: number }>();

// New phone / cleared browser: recovery code + PIN → a NEW device key.
// The old device key stops working (useful if the old phone was taken).
export async function POST(req: Request) {
  const { recoveryCode = "", pin = "" } = (await req.json()) as { recoveryCode?: string; pin?: string };
  const code = recoveryCode.trim().toUpperCase().replace(/\s+/g, "");
  const f = failures.get(code);
  if (f && f.until > Date.now()) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });

  const lookup = sha256(code);
  const profile = [...db.profiles.values()].find((p) => p.recoveryLookup === lookup);
  if (!profile || !verifyPassword(String(pin), profile.pinHash)) {
    const count = (f?.count ?? 0) + 1;
    failures.set(code, { count, until: count >= 5 ? Date.now() + 15 * 60_000 : 0 });
    return NextResponse.json({ error: "Recovery code or PIN is not correct." }, { status: 401 });
  }
  failures.delete(code);
  const deviceKey = randomBytes(32).toString("hex");
  profile.deviceKeyHash = sha256(deviceKey); // old device is signed out
  audit("Survivor", "profile restored on a new device");
  return NextResponse.json({ deviceKey, profileId: profile.id });
}
