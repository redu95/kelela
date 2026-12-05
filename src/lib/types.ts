// ⭐ Shared contracts – agree on these first. Announce any change to the team.

export type Lang = "en" | "am" | "om";

export type Recipient =
  | "police"
  | "one_stop_centre"
  | "legal_aid"
  | "shelter"
  | "trusted_contact";

export type AbuseType = "physical" | "sexual" | "emotional" | "economic" | "online" | "other";

export type AlertTrigger = "sos_button" | "code_word" | "duress_pin";
export type AlertStatus = "new" | "acknowledged" | "dispatched" | "closed";
export type ReportStatus = "received" | "in_review" | "referred";

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Region {
  id: string;
  name: Record<Lang, string>;
  center: GeoPoint;
}

export interface Profile {
  id: string; // random, no real identity – NO name, phone or email needed
  displayName?: string; // optional
  codeWord: string; // e.g. "red tomatoes"
  pinHash: string; // scrypt
  duressPinHash: string; // scrypt
  deviceKeyHash: string; // sha256 of the random key kept on her device
  recoveryLookup?: string; // sha256 of her recovery code (optional, written on paper)
  createdAt: string;
  homeRegionId: string; // used for code-word / duress alerts (no GPS prompt)
  anonymousByDefault: boolean;
  defaultRecipients: Recipient[];
}

export interface Report {
  id: string;
  referenceCode: string; // short code she can quote to a service
  createdAt: string;
  profileId?: string; // only stored when NOT anonymous
  regionId: string; // chosen by her, not GPS
  abuseType: AbuseType;
  details?: string; // optional
  anonymous: boolean;
  shareWith: Recipient[]; // her consent, per recipient
  wantsCallback: boolean;
  callbackPhone?: string; // only if wantsCallback
  status: ReportStatus;
  ownerProfileId?: string; // SERVER ONLY – lets her see & control her case. Never sent to partners.
  leadOrgId?: string; // one lead organisation per case, so she tells her story once
  leadOrgName?: string; // filled in for partner views
}

export interface Alert {
  id: string;
  referenceCode: string;
  createdAt: string;
  trigger: AlertTrigger;
  regionId: string;
  location?: GeoPoint & { precision: "exact" | "region" };
  expiresAt: string; // location auto-expires
  recipients: Recipient[];
  assignedServiceId?: string;
  status: AlertStatus;
  ownerProfileId?: string; // SERVER ONLY. Never sent to partners.
  leadOrgId?: string; // first organisation to acknowledge becomes lead
  leadOrgName?: string; // filled in for partner views
}

export interface Service {
  id: string;
  name: string;
  type: Exclude<Recipient, "trusted_contact">;
  regionId: string;
  location: GeoPoint;
  phone: string;
  hours: string;
  verified: true;
  synthetic: true;
}

export type ProfessionalRole = "doctor" | "lawyer" | "counsellor" | "social_worker";
export type ProfessionalStatus = "pending" | "verified" | "suspended";

export interface Professional {
  id: string;
  name: string;
  role: ProfessionalRole;
  languages: Lang[];
  verifiedBy: string; // licensing body that confirmed them
  licenceNo: string; // SYNTHETIC in the demo
  availability: string;
  status: ProfessionalStatus; // survivors only ever see "verified"
  createdAt: string;
  synthetic: true;
}

export interface Post {
  id: string;
  createdAt: string;
  kind: "post" | "event";
  title: string;
  body: string;
  date?: string;
  place?: string;
  imageUrl?: string; // uploaded & re-encoded in the browser (strips EXIF/GPS), stored as data URL
  imageAlt?: string; // short description for screen readers
}

export interface ChatEntry {
  id: string;
  keywords: string[];
  answer: Partial<Record<Lang, string>> & { en: string };
}

export interface Helpline {
  name: string;
  number: string;
}

export interface ChatReply {
  reply: string;
  kind: "answer" | "danger" | "fallback";
  helplines?: Helpline[];
  offerHuman: boolean;
}

// ---- Partner portal (police & organisations) ----
export type OrgRole = "admin" | "police" | "one_stop_centre" | "legal_aid" | "shelter";

export interface OrgAccount {
  id: string;
  orgName: string;
  email: string;
  role: OrgRole;
  serviceId?: string; // which verified service this account answers for
  passwordHash: string; // scrypt, never sent to the browser
  active: boolean;
  createdAt: string;
}

export type PublicOrgAccount = Omit<OrgAccount, "passwordHash">;

export interface AdminStats {
  alertsOpen: number;
  alertsTotal: number;
  reportsTotal: number;
  professionalsVerified: number;
  professionalsPending: number;
  upcomingEvents: number;
  orgAccounts: number;
  referralsOpen: number;
  breakGlass: number;
}

// ---- Referrals between partners (consent-based) ----
export type ServiceType = Exclude<Recipient, "trusted_contact">;
export type ReferralNeed = "safe_accommodation" | "medical" | "legal" | "counselling" | "protection";
export type ReferralUrgency = "now" | "today" | "this_week";
export type ShareField = "reference" | "area" | "abuse_type" | "details" | "callback_phone" | "location";
/** prior_choice = she already chose this type of organisation; in_app = she approves in Kelela;
 *  verbal = officer recorded her spoken consent; break_glass = imminent danger, she couldn't answer. */
export type ConsentRoute = "prior_choice" | "in_app" | "verbal" | "break_glass";
export type ReferralStatus =
  | "awaiting_consent" | "consent_declined" | "sent" | "accepted" | "declined" | "arrived" | "closed" | "withdrawn";

export interface ReferralMessage {
  id: string;
  at: string;
  fromOrgName: string;
  text: string;
  template: boolean;
}

export interface Referral {
  id: string;
  createdAt: string;
  updatedAt: string;
  caseKind: "alert" | "report";
  caseId: string;
  referenceCode: string;
  fromOrgId: string;
  fromOrgName: string;
  toServiceId: string;
  toServiceName: string;
  toRole: ServiceType;
  need: ReferralNeed;
  urgency: ReferralUrgency;
  shareFields: ShareField[];
  consent: { route: ConsentRoute; at?: string; recordedBy?: string; justification?: string };
  status: ReferralStatus;
  declineReason?: string;
  messages: ReferralMessage[];
  history: { at: string; status: ReferralStatus; by: string }[];
  ownerProfileId?: string; // SERVER ONLY
}

/** Only the fields she agreed to share – what the receiving partner sees. */
export interface SharedCaseView {
  caseType?: string;
  referenceCode?: string;
  area?: string;
  abuseType?: string;
  details?: string;
  callbackPhone?: string;
  location?: GeoPoint & { precision: "exact" | "region" };
}

export type PartnerReferral = Omit<Referral, "ownerProfileId"> & {
  direction: "incoming" | "outgoing";
  shared: SharedCaseView | null;
};

export interface SurvivorReferral {
  id: string;
  fromOrgName: string;
  toServiceName: string;
  toRole: ServiceType;
  need: ReferralNeed;
  urgency: ReferralUrgency;
  status: ReferralStatus;
  consentRoute: ConsentRoute;
  justification?: string;
  shareFields: ShareField[];
}

export interface MyCase {
  kind: "alert" | "report";
  id: string;
  referenceCode: string;
  createdAt: string;
  chosenRecipients: Recipient[];
  leadOrgName?: string;
  referrals: SurvivorReferral[];
}

export interface AuditEntry {
  at: string;
  actor: string; // organisation name, "Survivor" or "System"
  action: string;
  ref?: string; // case reference code – never personal data
}

export type UnlockResult =
  | { result: "ok"; profileId: string } | { result: "decoy" } | { result: "invalid" } | { result: "unknown_device" };
