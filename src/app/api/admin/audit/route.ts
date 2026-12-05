import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/store";

// Who did what, when – organisations and actions only, never survivor details.
export async function GET() {
  if (!(await requireRole(["admin"]))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  return NextResponse.json(db.audit.slice(0, 50));
}
