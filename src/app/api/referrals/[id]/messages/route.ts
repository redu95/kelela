import { NextResponse } from "next/server";
import { requireRole, RESPONDER_ROLES } from "@/lib/auth";
import { audit, db, newId } from "@/lib/store";
import { isReceiver, toPartner } from "@/lib/referrals";
import { MESSAGE_TEMPLATES as TEMPLATES } from "@/lib/referralText";


// Coordination thread tied to ONE referral. Only the two organisations can see it.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const acc = await requireRole(RESPONDER_ROLES);
  if (!acc) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const r = db.referrals.find((x) => x.id === id);
  const participant = r && (r.fromOrgId === acc.id || isReceiver(acc, r));
  if (!r || !participant) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!["sent", "accepted", "arrived"].includes(r.status)) {
    return NextResponse.json({ error: "Messages are only possible while the referral is active." }, { status: 400 });
  }

  const { text = "", template } = (await req.json()) as { text?: string; template?: string };
  const isTemplate = !!template && TEMPLATES.includes(template);
  const body = isTemplate ? template! : text.trim();
  if (!body) return NextResponse.json({ error: "Empty message." }, { status: 400 });
  if (!isTemplate) {
    if (body.length > 280) return NextResponse.json({ error: "Keep it short (280 characters)." }, { status: 400 });
    // Block phone numbers & obvious addresses: those go by phone, never in writing.
    if (/\d[\d\s-]{7,}\d/.test(body) || /\b(street|house no|kebele|ቀበሌ|የቤት ቁጥር)\b/i.test(body)) {
      return NextResponse.json({ error: "Don't write phone numbers or addresses here – call the desk instead." }, { status: 400 });
    }
  }
  r.messages.push({ id: newId(), at: new Date().toISOString(), fromOrgName: acc.orgName, text: body, template: isTemplate });
  r.updatedAt = new Date().toISOString();
  audit(acc.orgName, "referral message", r.referenceCode); // logs that a message was sent, not its content
  return NextResponse.json(toPartner(r, acc));
}
