import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/store";
import type { ProfessionalStatus } from "@/lib/types";

const STATUSES: ProfessionalStatus[] = ["pending", "verified", "suspended"];

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireRole(["admin"]))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  const { status } = (await req.json()) as { status?: ProfessionalStatus };
  const pro = db.professionals.find((p) => p.id === id);
  if (!pro || !status || !STATUSES.includes(status)) return NextResponse.json({ error: "not found" }, { status: 404 });
  pro.status = status;
  return NextResponse.json(pro);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireRole(["admin"]))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  db.professionals = db.professionals.filter((p) => p.id !== id);
  return NextResponse.json({ ok: true });
}
