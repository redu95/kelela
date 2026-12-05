// SERVER ONLY. Consent-based referrals between partner organisations.
// Rule: partners never forward a case – only she decides who knows.
import { db, withoutExpiredLocation } from "./store";
import { allRegions, allServices } from "./geo";
import type {
  Alert, MyCase, OrgAccount, PartnerReferral, Recipient, Referral, ReferralStatus, Report, ShareField, SharedCaseView,
  SurvivorReferral,
} from "./types";

export const ACTIVE: ReferralStatus[] = ["awaiting_consent", "sent", "accepted", "arrived"];
const VISIBLE_TO_RECEIVER: ReferralStatus[] = ["sent", "accepted", "arrived"];

export function findCase(kind: "alert" | "report", id: string): Alert | Report | undefined {
  return kind === "alert" ? db.alerts.find((a) => a.id === id) : db.reports.find((r) => r.id === id);
}

/** Which types of organisation she herself chose for this case. */
export function chosenRecipients(c: Alert | Report): Recipient[] {
  return "recipients" in c ? c.recipients : c.shareWith;
}

/** Is this account the receiving end of a referral? */
export function isReceiver(acc: OrgAccount, r: Referral): boolean {
  return acc.serviceId ? r.toServiceId === acc.serviceId : r.toRole === acc.role;
}

/** A partner may act on a case if she chose their type of organisation,
 *  or they received an active referral for it. */
export function canAccessCase(acc: OrgAccount, kind: "alert" | "report", id: string): boolean {
  const c = findCase(kind, id);
  if (!c) return false;
  if (chosenRecipients(c).includes(acc.role as Recipient)) return true;
  return db.referrals.some((r) => r.caseId === id && isReceiver(acc, r) && VISIBLE_TO_RECEIVER.includes(r.status));
}

const regionName = (id: string) => allRegions.find((r) => r.id === id)?.name.en ?? id;

/** Build ONLY the fields she agreed to share, and only while the referral is live. */
export function sharedView(r: Referral): SharedCaseView | null {
  if (!VISIBLE_TO_RECEIVER.includes(r.status)) return null;
  const c = findCase(r.caseKind, r.caseId);
  if (!c) return null;
  const has = (f: ShareField) => r.shareFields.includes(f);
  const v: SharedCaseView = { caseType: r.caseKind === "alert" ? "Alert" : "Report" };
  if (has("reference")) v.referenceCode = c.referenceCode;
  if (has("area")) v.area = regionName(c.regionId);
  if ("abuseType" in c) {
    if (has("abuse_type")) v.abuseType = c.abuseType;
    if (has("details") && c.details) v.details = c.details;
    if (has("callback_phone") && c.callbackPhone) v.callbackPhone = c.callbackPhone;
  } else if (has("location")) {
    const live = withoutExpiredLocation(c);
    if (live.location) v.location = live.location;
  }
  return v;
}

export function toPartner(r: Referral, acc: OrgAccount): PartnerReferral {
  const { ownerProfileId: _hidden, ...rest } = r;
  const direction = r.fromOrgId === acc.id ? "outgoing" : "incoming";
  return { ...rest, direction, shared: direction === "incoming" ? sharedView(r) : null };
}

export function toSurvivor(r: Referral): SurvivorReferral {
  return {
    id: r.id, fromOrgName: r.fromOrgName, toServiceName: r.toServiceName, toRole: r.toRole,
    need: r.need, urgency: r.urgency, status: r.status, consentRoute: r.consent.route,
    justification: r.consent.route === "break_glass" ? r.consent.justification : undefined,
    shareFields: r.shareFields,
  };
}

export function myCases(profileId: string): MyCase[] {
  const cases: (Alert | Report)[] = [
    ...db.alerts.filter((a) => a.ownerProfileId === profileId),
    ...db.reports.filter((r) => r.ownerProfileId === profileId),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return cases.map((c) => ({
    kind: "recipients" in c ? "alert" : "report",
    id: c.id,
    referenceCode: c.referenceCode,
    createdAt: c.createdAt,
    chosenRecipients: chosenRecipients(c),
    leadOrgName: c.leadOrgId ? db.orgs.get(c.leadOrgId)?.orgName : undefined,
    referrals: db.referrals.filter((r) => r.caseId === c.id).map(toSurvivor),
  }));
}

export function setStatus(r: Referral, status: ReferralStatus, by: string) {
  r.status = status;
  r.updatedAt = new Date().toISOString();
  r.history.push({ at: r.updatedAt, status, by });
}

export function serviceById(id: string) {
  return allServices.find((s) => s.id === id);
}
