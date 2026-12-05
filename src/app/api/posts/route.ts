import { NextResponse } from "next/server";
import { db, newId } from "@/lib/store";
import type { Post } from "@/lib/types";

export async function GET() {
  return NextResponse.json(db.posts);
}

// Admin: add a post/event. (Demo has no admin auth – add it before any real use.)
export async function POST(req: Request) {
  const b = (await req.json()) as Partial<Post>;
  if (!b.title || !b.body) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const post: Post = {
    id: newId(),
    createdAt: new Date().toISOString(),
    kind: b.kind === "event" ? "event" : "post",
    title: b.title.slice(0, 120),
    body: b.body.slice(0, 1000),
    date: b.date || undefined,
    place: b.place || undefined,
  };
  db.posts.unshift(post);
  return NextResponse.json(post);
}
