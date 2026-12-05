import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/store";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireRole(["admin"]))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  db.posts = db.posts.filter((p) => p.id !== id);
  return NextResponse.json({ ok: true });
}
