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
  // Images: only re-encoded uploads (data URLs). No external links – they would leak
  // visitors' IP addresses to third-party servers.
  const img = typeof b.imageUrl === "string" ? b.imageUrl : "";
  if (img && (!/^data:image\/(jpeg|png|webp);base64,/.test(img) || img.length > 1_200_000)) {
    return NextResponse.json({ error: "Image must be a JPEG, PNG or WebP under ~900 KB." }, { status: 400 });
  }
  const post: Post = {
    id: newId(),
    createdAt: new Date().toISOString(),
    kind: b.kind === "event" ? "event" : "post",
    title: b.title.trim().slice(0, 120),
    body: b.body.trim().slice(0, 1000),
    date: b.date || undefined,
    place: b.place?.trim().slice(0, 120) || undefined,
    imageUrl: img || undefined,
    imageAlt: img ? (b.imageAlt ?? "").trim().slice(0, 140) || undefined : undefined,
  };
  db.posts.unshift(post);
  return NextResponse.json(post);
}
