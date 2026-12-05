// SERVER ONLY. Partner-portal sessions: random token in an httpOnly cookie,
// session kept server-side (in memory for the demo).
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import type { NextResponse } from "next/server";
import { db } from "./store";
import type { OrgAccount, OrgRole, PublicOrgAccount } from "./types";

export const SESSION_COOKIE = "kelela_org";
const SESSION_HOURS = 8;
export const MAX_FAILED_LOGINS = 5;
export const LOCK_MINUTES = 5;

export const RESPONDER_ROLES: OrgRole[] = ["police", "one_stop_centre", "legal_aid", "shelter"];

export function toPublic(a: OrgAccount): PublicOrgAccount {
  const { passwordHash: _secret, ...rest } = a;
  return rest;
}

export function startSession(res: NextResponse, accountId: string) {
  const token = randomBytes(32).toString("hex");
  db.sessions.set(token, { accountId, expiresAt: Date.now() + SESSION_HOURS * 3600_000 });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function endSession(res: NextResponse) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) db.sessions.delete(token);
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
}

/** The signed-in partner account, or null. */
export async function currentOrg(): Promise<OrgAccount | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const s = db.sessions.get(token);
  if (!s || s.expiresAt < Date.now()) {
    if (s) db.sessions.delete(token);
    return null;
  }
  const acc = db.orgs.get(s.accountId);
  return acc && acc.active ? acc : null;
}

/** Use in API routes: returns the account if it has one of the roles, else null (→ 401/403). */
export async function requireRole(roles: OrgRole[]): Promise<OrgAccount | null> {
  const acc = await currentOrg();
  return acc && roles.includes(acc.role) ? acc : null;
}
