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
  id: string; // random, no real identity
  displayName?: string; // optional
  codeWord: string; // e.g. "red tomatoes"
  pinHash: string;
  duressPinHash: string;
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
}

export interface Alert {
  id: string;
  createdAt: string;
  trigger: AlertTrigger;
  regionId: string;
  location?: GeoPoint & { precision: "exact" | "region" };
  expiresAt: string; // location auto-expires
  recipients: Recipient[];
  assignedServiceId?: string;
  status: AlertStatus;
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
}

export type UnlockResult = { result: "ok"; profileId: string } | { result: "decoy" } | { result: "invalid" };
