// Frontend fetch helpers. Components call these – never fetch() directly –
// so the team can mock or change endpoints in one place.
import type {
  AbuseType, Alert, ChatReply, GeoPoint, Lang, Post, Professional, Recipient, Report, Service, UnlockResult,
} from "./types";

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json() as Promise<T>;
}

export const api = {
  unlock: (pin: string) => req<UnlockResult>("/api/auth/unlock", { method: "POST", body: JSON.stringify({ pin }) }),

  saveNote: (text: string) => req<{ saved: true }>("/api/notes", { method: "POST", body: JSON.stringify({ text }) }),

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
  addPost: (body: Omit<Post, "id" | "createdAt">) => req<Post>("/api/posts", { method: "POST", body: JSON.stringify(body) }),

  // Responder side
  alerts: (as: Recipient) => req<{ alerts: Alert[]; reports: Report[] }>(`/api/alerts?as=${as}`),
  setAlertStatus: (id: string, status: Alert["status"]) =>
    req<Alert>(`/api/alerts/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
};
