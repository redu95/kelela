import { NextResponse } from "next/server";
import { db } from "@/lib/store";
import { verifyPassword } from "@/lib/password";
import { LOCK_MINUTES, MAX_FAILED_LOGINS, startSession, toPublic } from "@/lib/auth";

export async function POST(req: Request) {
  const { email = "", password = "" } = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
  const key = String(email).trim().toLowerCase();

  // Lock out repeated guesses.
  const fail = db.loginFailures.get(key);
  if (fail && fail.lockedUntil > Date.now()) {
    return NextResponse.json({ error: `Too many attempts. Try again in ${LOCK_MINUTES} minutes.` }, { status: 429 });
  }

  const acc = [...db.orgs.values()].find((a) => a.email === key);
  if (!acc || !acc.active || !verifyPassword(String(password), acc.passwordHash)) {
    const count = (fail?.count ?? 0) + 1;
    db.loginFailures.set(key, {
      count: count >= MAX_FAILED_LOGINS ? 0 : count,
      lockedUntil: count >= MAX_FAILED_LOGINS ? Date.now() + LOCK_MINUTES * 60_000 : 0,
    });
    // Same message whether the email exists or not.
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  db.loginFailures.delete(key);
  console.info(JSON.stringify({ event: "org_login", account_id: acc.id, role: acc.role }));
  const res = NextResponse.json({ account: toPublic(acc) });
  startSession(res, acc.id);
  return res;
}
