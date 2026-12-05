import { NextResponse } from "next/server";
import { nearestServices, regionCenter } from "@/lib/geo";
import type { Recipient } from "@/lib/types";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const region = sp.get("region") ?? "bole";
  const types = (sp.get("types") ?? "police,one_stop_centre,legal_aid,shelter").split(",") as Recipient[];
  return NextResponse.json(nearestServices(regionCenter(region), types, 5));
}
