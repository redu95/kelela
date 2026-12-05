import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db, newId } from "@/lib/store";
import type { Post } from "@/lib/types";

// Events & awareness posts shown in the survivor "News" tab.
export async function GET() {
  if (!(await requireRole(["admin"]))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  return NextResponse.json(db.posts);
}

export async function POST(req: Request) {
  if (!(await requireRole(["admin"]))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const b = (await req.json()) as Partial<Post>;
  if (!b.title?.trim() || !b.body?.trim()) return NextResponse.json({ error: "Title and description are required." }, { status: 400 });
  if (b.kind === "event" && !b.date) return NextResponse.json({ error: "Events need a date." }, { status: 400 });
  const post: Post = {
    id: newId(),
    createdAt: new Date().toISOString(),
    kind: b.kind === "event" ? "event" : "post",
    title: b.title.trim().slice(0, 120),
    body: b.body.trim().slice(0, 1000),
    date: b.date || undefined,
    place: b.place?.trim().slice(0, 120) || undefined,
  };
  db.posts.unshift(post);
  return NextResponse.json(post);
}
