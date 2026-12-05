import { NextResponse } from "next/server";
import { db } from "@/lib/store";
import type { AlertStatus } from "@/lib/types";

const STATUSES: AlertStatus[] = ["new", "acknowledged", "dispatched", "closed"];

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { status } = (await req.json()) as { status?: AlertStatus };
  const alert = db.alerts.find((a) => a.id === id);
  if (!alert || !status || !STATUSES.includes(status)) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  alert.status = status;
  if (status === "closed") delete alert.location; // data minimisation once handled
  return NextResponse.json(alert);
}
