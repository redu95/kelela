import { NextResponse } from "next/server";
import { requireRole, toPublic, RESPONDER_ROLES } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { db, newId } from "@/lib/store";
import { allServices } from "@/lib/geo";
import type { OrgAccount, OrgRole } from "@/lib/types";

export async function GET() {
  if (!(await requireRole(["admin"]))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  return NextResponse.json([...db.orgs.values()].map(toPublic));
}

// Admin creates a partner account after verifying the organisation offline.
export async function POST(req: Request) {
  if (!(await requireRole(["admin"]))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const b = (await req.json()) as { orgName?: string; email?: string; role?: OrgRole; serviceId?: string; password?: string };
  const email = (b.email ?? "").trim().toLowerCase();
  if (!b.orgName?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !b.role || !RESPONDER_ROLES.includes(b.role)) {
    return NextResponse.json({ error: "Organisation name, a valid email and a role are required." }, { status: 400 });
  }
  if (!b.password || b.password.length < 10) {
    return NextResponse.json({ error: "Temporary password must be at least 10 characters." }, { status: 400 });
  }
  if ([...db.orgs.values()].some((o) => o.email === email)) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }
  const serviceId = allServices.find((s) => s.id === b.serviceId && s.type === b.role)?.id;
  const acc: OrgAccount = {
    id: newId(), orgName: b.orgName.trim().slice(0, 100), email, role: b.role, serviceId,
    passwordHash: hashPassword(b.password), active: true, createdAt: new Date().toISOString(),
  };
  db.orgs.set(acc.id, acc);
  return NextResponse.json(toPublic(acc));
}
