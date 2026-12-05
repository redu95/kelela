// In-memory store for the hackathon demo. Lives on globalThis so Next.js
// hot-reload doesn't wipe it. SERVER ONLY – never import from a client component.
// Swap for SQLite/Postgres later without changing the API routes' contracts.
import { createHash, randomBytes, randomUUID } from "crypto";
import type { Alert, AuditEntry, OrgAccount, Post, Professional, Profile, Referral, Report } from "./types";
import postsSeed from "@/data/posts.json";
import professionalsSeed from "@/data/professionals.json";
import { DEMO_ACCOUNTS } from "@/data/demo-accounts";
import { hashPassword } from "./password";

export const DEMO_PROFILE_ID = "demo-profile";
const LOCATION_TTL_HOURS = 24;

// Demo only. In production use argon2/bcrypt with a per-user salt.
export function hashPin(pin: string): string {
  return createHash("sha256").update(`kelela:${pin}`).digest("hex");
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
    pinHash: hashPin(process.env.DEMO_PIN ?? "1234"),
    duressPinHash: hashPin(process.env.DEMO_DURESS_PIN ?? "0000"),
    homeRegionId: "bole",
    anonymousByDefault: true,
    defaultRecipients: ["police", "one_stop_centre"],
  };
  return {
    profiles: new Map([[demo.id, demo]]),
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

const g = globalThis as unknown as { __kelelaDbV3?: Db };
export const db: Db = g.__kelelaDbV3 ?? (g.__kelelaDbV3 = seed());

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
