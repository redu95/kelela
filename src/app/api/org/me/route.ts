import { NextResponse } from "next/server";
import { currentOrg, toPublic } from "@/lib/auth";

export async function GET() {
  const acc = await currentOrg();
  if (!acc) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(toPublic(acc));
}
