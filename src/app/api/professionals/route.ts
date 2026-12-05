import { NextResponse } from "next/server";
import { db } from "@/lib/store";

// Survivors only ever see verified experts. Licence numbers stay internal.
export async function GET() {
  const list = db.professionals
    .filter((p) => p.status === "verified")
    .map(({ licenceNo: _internal, ...p }) => p);
  return NextResponse.json(list);
}
