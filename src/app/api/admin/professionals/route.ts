import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db, newId } from "@/lib/store";
import type { Lang, Professional, ProfessionalRole } from "@/lib/types";

const ROLES: ProfessionalRole[] = ["doctor", "lawyer", "counsellor", "social_worker"];
const LANGS: Lang[] = ["en", "am", "om"];

export async function GET() {
  if (!(await requireRole(["admin"]))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  return NextResponse.json(db.professionals);
}

export async function POST(req: Request) {
  if (!(await requireRole(["admin"]))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const b = (await req.json()) as Partial<Professional>;
  if (!b.name?.trim() || !b.role || !ROLES.includes(b.role) || !b.verifiedBy?.trim() || !b.licenceNo?.trim()) {
    return NextResponse.json({ error: "Name, role, licensing body and licence number are required." }, { status: 400 });
  }
  const pro: Professional = {
    id: newId(),
    name: b.name.trim().slice(0, 80),
    role: b.role,
    languages: (b.languages ?? []).filter((l) => LANGS.includes(l)),
    verifiedBy: b.verifiedBy.trim().slice(0, 80),
    licenceNo: b.licenceNo.trim().slice(0, 40),
    availability: (b.availability ?? "").trim().slice(0, 80),
    status: "pending", // must be verified before survivors can see them
    createdAt: new Date().toISOString(),
    synthetic: true,
  };
  db.professionals.unshift(pro);
  return NextResponse.json(pro);
}
