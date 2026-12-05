import { NextResponse } from "next/server";
import { audit, db, newId, newReferenceCode } from "@/lib/store";
import { nearestServices, regionCenter } from "@/lib/geo";
import type { AbuseType, Recipient, Report } from "@/lib/types";

const ABUSE: AbuseType[] = ["physical", "sexual", "emotional", "economic", "online", "other"];
const RECIPIENTS: Recipient[] = ["police", "one_stop_centre", "legal_aid", "shelter", "trusted_contact"];

export async function POST(req: Request) {
  const b = (await req.json()) as Partial<Report>;

  // Validate input – never trust the client.
  if (!b.regionId || !b.abuseType || !ABUSE.includes(b.abuseType)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const shareWith = (b.shareWith ?? []).filter((r) => RECIPIENTS.includes(r));

  const report: Report = {
    id: newId(),
    referenceCode: newReferenceCode(),
    createdAt: new Date().toISOString(),
    profileId: b.anonymous ? undefined : b.profileId, // anonymous → not linked to her
    regionId: b.regionId,
    abuseType: b.abuseType,
    details: b.details?.slice(0, 1000) || undefined,
    anonymous: b.anonymous ?? true,
    shareWith,
    wantsCallback: !!b.wantsCallback,
    callbackPhone: b.wantsCallback ? b.callbackPhone?.slice(0, 20) : undefined,
    status: "received",
    // "Anonymous" = partners never learn who she is. Kelela keeps this internal link
    // (never sent to partners) so she can approve referrals and withdraw consent.
    ownerProfileId: b.profileId && db.profiles.has(b.profileId) ? b.profileId : undefined,
  };
  db.reports.unshift(report);

  // Log events, not people.
  audit("Survivor", "report submitted", report.referenceCode);

  const nearest = nearestServices(regionCenter(report.regionId), shareWith, 3);
  return NextResponse.json({ id: report.id, referenceCode: report.referenceCode, nearest });
}
