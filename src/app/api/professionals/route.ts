import { NextResponse } from "next/server";
import professionals from "@/data/professionals.json";

export async function GET() {
  return NextResponse.json(professionals);
}
