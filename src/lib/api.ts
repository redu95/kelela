// Frontend fetch helpers. Components call these – never fetch() directly –
// so the team can mock or change endpoints in one place.
import type {
  AbuseType, AdminStats, Alert, AuditEntry, MyCase, PartnerReferral, ReferralNeed, ReferralUrgency, ShareField, ChatReply, GeoPoint, Lang, OrgRole, Post, Professional, ProfessionalStatus,
  PublicOrgAccount, Recipient, Report, Service, UnlockResult,
} from "./types";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(res.status, body.error ?? `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  unlock: (deviceKey: string, pin: string) =>
    req<UnlockResult>("/api/auth/unlock", { method: "POST", body: JSON.stringify({ deviceKey, pin }) }),

  saveNote: (text: string, deviceKey: string | null) =>
    req<{ saved: true }>("/api/notes", { method: "POST", body: JSON.stringify({ text, deviceKey }) }),

  // First-time setup (no registration) & restore on a new phone
  setupProfile: (body: { pin: string; duressPin: string; codeWord: string; homeRegionId: string; defaultRecipients: Recipient[]; wantsRecovery: boolean }) =>
    req<{ deviceKey: string; recoveryCode?: string; profileId: string }>("/api/profile/setup", { method: "POST", body: JSON.stringify(body) }),
  restoreProfile: (recoveryCode: string, pin: string) =>
    req<{ deviceKey: string; profileId: string }>("/api/profile/restore", { method: "POST", body: JSON.stringify({ recoveryCode, pin }) }),

  createReport: (body: {
    profileId?: string; regionId: string; abuseType: AbuseType; details?: string;
    anonymous: boolean; shareWith: Recipient[]; wantsCallback: boolean; callbackPhone?: string;
  }) => req<{ id: string; referenceCode: string; nearest: (Service & { distanceKm: number })[] }>(
    "/api/reports", { method: "POST", body: JSON.stringify(body) }),

  sendSos: (body: { profileId?: string; regionId: string; recipients: Recipient[]; location?: GeoPoint & { precision: "exact" | "region" } }) =>
    req<{ id: string; assignedService?: Service & { distanceKm: number } }>("/api/alerts", { method: "POST", body: JSON.stringify(body) }),

  chat: (body: { profileId?: string; message: string; lang: Lang }) =>
    req<ChatReply>("/api/chat", { method: "POST", body: JSON.stringify(body) }),

  services: (regionId: string, types: Recipient[]) =>
    req<(Service & { distanceKm: number })[]>(`/api/services?region=${encodeURIComponent(regionId)}&types=${types.join(",")}`),

  professionals: () => req<Professional[]>("/api/professionals"),

  posts: () => req<Post[]>("/api/posts"),

  // Partner portal (police & organisations)
  login: (email: string, password: string) =>
    req<{ account: PublicOrgAccount }>("/api/org/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  logout: () => req<{ ok: true }>("/api/org/logout", { method: "POST" }),
  me: () => req<PublicOrgAccount>("/api/org/me"),

  // Responder side (role comes from the session, not the URL)
  alerts: () => req<{ alerts: Alert[]; reports: Report[] }>("/api/alerts"),
  setAlertStatus: (id: string, status: Alert["status"]) =>
    req<Alert>(`/api/alerts/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),

  // Referrals between partners (consent-based)
  referrals: () => req<{ incoming: PartnerReferral[]; outgoing: PartnerReferral[] }>("/api/referrals"),
  createReferral: (body: {
    caseKind: "alert" | "report"; caseId: string; toServiceId: string; need: ReferralNeed; urgency: ReferralUrgency;
    shareFields: ShareField[]; consentRoute?: "in_app" | "verbal" | "break_glass"; verbalConfirmed?: boolean; justification?: string;
  }) => req<PartnerReferral>("/api/referrals", { method: "POST", body: JSON.stringify(body) }),
  referralAction: (id: string, action: "accept" | "decline" | "arrived" | "close", reason?: string) =>
    req<PartnerReferral>(`/api/referrals/${id}`, { method: "PATCH", body: JSON.stringify({ action, reason }) }),
  referralMessage: (id: string, body: { template?: string; text?: string }) =>
    req<PartnerReferral>(`/api/referrals/${id}/messages`, { method: "POST", body: JSON.stringify(body) }),

  // Survivor: her cases & consent
  myCases: (profileId: string) => req<MyCase[]>(`/api/me/case?profileId=${encodeURIComponent(profileId)}`),
  answerConsent: (profileId: string, referralId: string, decision: "yes" | "no") =>
    req<MyCase[]>("/api/me/consent", { method: "POST", body: JSON.stringify({ profileId, referralId, decision }) }),
  withdrawConsent: (profileId: string, referralId: string) =>
    req<MyCase[]>("/api/me/withdraw", { method: "POST", body: JSON.stringify({ profileId, referralId }) }),

  // Admin dashboard
  admin: {
    stats: () => req<AdminStats>("/api/admin/stats"),
    audit: () => req<AuditEntry[]>("/api/admin/audit"),
    professionals: () => req<Professional[]>("/api/admin/professionals"),
    addProfessional: (body: Pick<Professional, "name" | "role" | "languages" | "verifiedBy" | "licenceNo" | "availability">) =>
      req<Professional>("/api/admin/professionals", { method: "POST", body: JSON.stringify(body) }),
    setProfessionalStatus: (id: string, status: ProfessionalStatus) =>
      req<Professional>(`/api/admin/professionals/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    removeProfessional: (id: string) => req<{ ok: true }>(`/api/admin/professionals/${id}`, { method: "DELETE" }),
    events: () => req<Post[]>("/api/admin/events"),
    addEvent: (body: Omit<Post, "id" | "createdAt">) => req<Post>("/api/admin/events", { method: "POST", body: JSON.stringify(body) }),
    removeEvent: (id: string) => req<{ ok: true }>(`/api/admin/events/${id}`, { method: "DELETE" }),
    orgs: () => req<PublicOrgAccount[]>("/api/admin/orgs"),
    addOrg: (body: { orgName: string; email: string; role: OrgRole; serviceId?: string; password: string }) =>
      req<PublicOrgAccount>("/api/admin/orgs", { method: "POST", body: JSON.stringify(body) }),
    setOrgActive: (id: string, active: boolean) =>
      req<PublicOrgAccount>(`/api/admin/orgs/${id}`, { method: "PATCH", body: JSON.stringify({ active }) }),
  },
};
