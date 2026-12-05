// In-memory store for the hackathon demo. Lives on globalThis so Next.js
// hot-reload doesn't wipe it. SERVER ONLY – never import from a client component.
// Swap for SQLite/Postgres later without changing the API routes' contracts.
import { DEMO_MODE } from "./demoMode";
import { createHash, randomBytes, randomUUID } from "crypto";
import type { Alert, AuditEntry, OrgAccount, Post, Professional, Profile, Referral, Report } from "./types";
import postsSeed from "@/data/posts.json";
import professionalsSeed from "@/data/professionals.json";
import { DEMO_ACCOUNTS } from "@/data/demo-accounts";
import { hashPassword } from "./password";

export const DEMO_PROFILE_ID = "demo-profile";
const LOCATION_TTL_HOURS = 24;

/** For high-entropy random secrets (device keys, recovery codes) – sha256 is enough. */
export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/** Dev-only device key for the built-in demo profile (PIN 1234, duress 0000). */
export const DEMO_DEVICE_KEY = "demo-device";

export function profileByDevice(deviceKey?: string | null): Profile | undefined {
  if (!deviceKey) return undefined;
  const h = sha256(deviceKey);
  return [...db.profiles.values()].find((p) => p.deviceKeyHash === h);
}

export interface Session {
  accountId: string;
  expiresAt: number;
}

interface Db {
  profiles: Map<string, Profile>;
  reports: Report[];
  alerts: Alert[];
  posts: Post[];
  professionals: Professional[];
  orgs: Map<string, OrgAccount>; // partner-portal accounts (police, OSC, legal aid, shelter, admin)
  sessions: Map<string, Session>; // token -> session
  loginFailures: Map<string, { count: number; lockedUntil: number }>;
  referrals: Referral[];
  audit: AuditEntry[];
}

function seed(): Db {
  const demo: Profile = {
    id: DEMO_PROFILE_ID,
    displayName: "Test User 01 (SYNTHETIC)",
    codeWord: process.env.DEMO_CODE_WORD ?? "red tomatoes",
    pinHash: hashPassword(process.env.DEMO_PIN ?? "1234"),
    duressPinHash: hashPassword(process.env.DEMO_DURESS_PIN ?? "0000"),
    deviceKeyHash: sha256(DEMO_DEVICE_KEY),
    createdAt: new Date().toISOString(),
    homeRegionId: "bole",
    anonymousByDefault: true,
    defaultRecipients: ["police", "one_stop_centre"],
  };
  return {
    // The demo profile exists only in development.
    profiles: new Map<string, Profile>(DEMO_MODE ? [[demo.id, demo]] : []),
    reports: [],
    alerts: [],
    posts: postsSeed as Post[],
    professionals: professionalsSeed as Professional[],
    orgs: new Map(
      DEMO_ACCOUNTS.map((a, i) => {
        const id = `org-${i + 1}`;
        const acc: OrgAccount = {
          id, orgName: a.orgName, email: a.email, role: a.role, serviceId: a.serviceId,
          passwordHash: hashPassword(a.password), active: true, createdAt: new Date().toISOString(),
        };
        return [id, acc];
      }),
    ),
    sessions: new Map(),
    loginFailures: new Map(),
    referrals: [],
    audit: [],
  };
}

const g = globalThis as unknown as { __kelelaDbV4?: Db };
export const db: Db = g.__kelelaDbV4 ?? (g.__kelelaDbV4 = seed());

export function newId(): string {
  return randomUUID();
}

export function newReferenceCode(): string {
  return "KL-" + randomBytes(3).toString("hex").toUpperCase();
}

export function locationExpiry(): string {
  return new Date(Date.now() + LOCATION_TTL_HOURS * 3600_000).toISOString();
}

/** Strip location from alerts whose location has expired. */
export function withoutExpiredLocation(a: Alert): Alert {
  if (a.location && Date.parse(a.expiresAt) < Date.now()) {
    const { location: _drop, ...rest } = a;
    return rest;
  }
  return a;
}

/** Append-only audit trail. Names organisations and actions – never survivor details. */
export function audit(actor: string, action: string, ref?: string) {
  db.audit.unshift({ at: new Date().toISOString(), actor, action, ref });
  if (db.audit.length > 500) db.audit.length = 500;
  console.info(JSON.stringify({ event: "audit", actor, action, ref }));
}
