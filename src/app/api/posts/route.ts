import { NextResponse } from "next/server";
import { db } from "@/lib/store";

// Public read for the survivor News tab. Creating/deleting is admin-only: /api/admin/events
export async function GET() {
  return NextResponse.json(db.posts);
}
