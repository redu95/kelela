import { NextResponse } from "next/server";
import { requireRole, toPublic } from "@/lib/auth";
import { db } from "@/lib/store";

// Activate / deactivate a partner account. Deactivating ends its sessions immediately.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await requireRole(["admin"]);
  if (!me) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await params;
  const { active } = (await req.json()) as { active?: boolean };
  const acc = db.orgs.get(id);
  if (!acc || typeof active !== "boolean") return NextResponse.json({ error: "not found" }, { status: 404 });
  if (acc.id === me.id) return NextResponse.json({ error: "You can't deactivate your own account." }, { status: 400 });
  acc.active = active;
  if (!active) for (const [token, s] of db.sessions) if (s.accountId === id) db.sessions.delete(token);
  return NextResponse.json(toPublic(acc));
}
