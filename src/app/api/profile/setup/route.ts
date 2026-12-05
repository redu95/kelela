import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { audit, db, newId, sha256 } from "@/lib/store";
import { hashPassword } from "@/lib/password";
import { normalize } from "@/lib/text";
import { allRegions } from "@/lib/geo";
import type { Profile, Recipient } from "@/lib/types";

const RECIPIENTS: Recipient[] = ["police", "one_stop_centre", "legal_aid", "shelter", "trusted_contact"];
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I/L confusion

function recoveryCode(): string {
  const bytes = randomBytes(12);
  const chars = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

// First-time setup – NOT registration. No name, phone or email.
// Returns a random device key (kept on her phone) and an optional recovery code (for paper).
export async function POST(req: Request) {
  const b = (await req.json()) as {
    pin?: string; duressPin?: string; codeWord?: string; homeRegionId?: string; defaultRecipients?: Recipient[]; wantsRecovery?: boolean;
  };
  const pin = String(b.pin ?? "");
  const duress = String(b.duressPin ?? "");
  const code = normalize(String(b.codeWord ?? ""));

  if (!/^\d{4}$/.test(pin) || !/^\d{4}$/.test(duress)) return NextResponse.json({ error: "PINs must be 4 digits." }, { status: 400 });
  if (pin === duress) return NextResponse.json({ error: "The emergency PIN must be different from your PIN." }, { status: 400 });
  if (code.length < 6 || code.split(" ").length < 2) {
    return NextResponse.json({ error: "Use a code phrase of at least two words." }, { status: 400 });
  }
  const homeRegionId = allRegions.some((r) => r.id === b.homeRegionId) ? b.homeRegionId! : allRegions[0].id;
  const defaultRecipients = (b.defaultRecipients ?? []).filter((r) => RECIPIENTS.includes(r));

  const deviceKey = randomBytes(32).toString("hex");
  const recovery = b.wantsRecovery ? recoveryCode() : undefined;
  const profile: Profile = {
    id: newId(),
    codeWord: code,
    pinHash: hashPassword(pin),
    duressPinHash: hashPassword(duress),
    deviceKeyHash: sha256(deviceKey),
    recoveryLookup: recovery ? sha256(recovery) : undefined,
    homeRegionId,
    anonymousByDefault: true,
    defaultRecipients: defaultRecipients.length ? defaultRecipients : ["police", "one_stop_centre"],
    createdAt: new Date().toISOString(),
  };
  db.profiles.set(profile.id, profile);
  audit("Survivor", "anonymous profile created");
  return NextResponse.json({ deviceKey, recoveryCode: recovery, profileId: profile.id });
}
