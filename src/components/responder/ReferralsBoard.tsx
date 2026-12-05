"use client";
// Referrals inbox/outbox with a coordination thread per referral. Polls every 3 s.
import { useEffect, useState } from "react";
import Icon from "@/components/shared/Icon";
import { Badge, Button, Card, ErrorNote, PageHeader, inputCls } from "@/components/portal/ui";
import { api } from "@/lib/api";
import {
  CONSENT_LABEL, DECLINE_REASONS, FIELD_LABEL, MESSAGE_TEMPLATES, NEED_LABEL, STATUS_LABEL, URGENCY_LABEL,
} from "@/lib/referralText";
import type { PartnerReferral, PublicOrgAccount, ReferralStatus } from "@/lib/types";

const TONE: Record<ReferralStatus, "green" | "amber" | "red" | "pink" | "grey"> = {
  awaiting_consent: "amber", consent_declined: "grey", sent: "pink", accepted: "green", declined: "red",
  arrived: "green", closed: "grey", withdrawn: "grey",
};
const time = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function ReferralsBoard({ account }: { account: PublicOrgAccount }) {
  const [data, setData] = useState<{ incoming: PartnerReferral[]; outgoing: PartnerReferral[] }>({ incoming: [], outgoing: [] });
  const [tab, setTab] = useState<"incoming" | "outgoing">("incoming");
  const [selId, setSelId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [reason, setReason] = useState(DECLINE_REASONS[0]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const load = () => api.referrals().then((d) => { if (alive) setData(d); }).catch(() => {});
    load();
    const id = setInterval(load, 3000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const list = data[tab];
  const sel = list.find((r) => r.id === selId) ?? list[0];
  const newIncoming = data.incoming.filter((r) => r.status === "sent").length;

  function replace(updated: PartnerReferral) {
    setData((d) => ({ ...d, [updated.direction]: d[updated.direction].map((r) => (r.id === updated.id ? updated : r)) }));
  }
  async function act(action: "accept" | "decline" | "arrived" | "close") {
    if (!sel) return;
    setError("");
    try { replace(await api.referralAction(sel.id, action, action === "decline" ? reason : undefined)); }
    catch (e) { setError(e instanceof Error ? e.message : "Failed"); }
  }
  async function send(body: { template?: string; text?: string }) {
    if (!sel) return;
    setError("");
    try { replace(await api.referralMessage(sel.id, body)); setText(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Failed"); }
  }

  const live = sel && ["sent", "accepted", "arrived"].includes(sel.status);
  const incoming = sel?.direction === "incoming";

  return (
    <>
      <PageHeader title="Referrals" subtitle="Consent-based hand-offs between verified partners. Only the two organisations involved see a referral." />

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <Card className="p-0">
          <div className="grid grid-cols-2 gap-1 border-b border-line p-2">
            {(["incoming", "outgoing"] as const).map((t) => (
              <button key={t} onClick={() => { setTab(t); setSelId(null); }}
                className={`rounded-lg py-2 text-sm font-semibold capitalize ${tab === t ? "bg-primary text-white" : "text-muted hover:bg-secondary"}`}>
                {t === "incoming" ? `Received${newIncoming ? ` (${newIncoming} new)` : ""}` : "Sent"}
              </button>
            ))}
          </div>
          <div className="max-h-[70vh] overflow-y-auto">
            {list.length === 0 && <p className="p-6 text-center text-sm text-muted">No referrals yet.</p>}
            {list.map((r) => (
              <button key={r.id} onClick={() => setSelId(r.id)}
                className={`block w-full border-b border-line p-4 text-left hover:bg-bg ${sel?.id === r.id ? "bg-secondary/60" : ""}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold">{r.referenceCode}</span>
                  <Badge tone={TONE[r.status]}>{STATUS_LABEL[r.status]}</Badge>
                </div>
                <p className="mt-1 text-sm font-semibold text-ink">{NEED_LABEL[r.need]} · {URGENCY_LABEL[r.urgency]}</p>
                <p className="text-xs text-muted">{r.direction === "incoming" ? `From ${r.fromOrgName}` : `To ${r.toServiceName}`}</p>
                {r.consent.route === "break_glass" && <p className="mt-1 text-xs font-bold text-red-700">EMERGENCY SHARE</p>}
              </button>
            ))}
          </div>
        </Card>

        {sel ? (
          <Card className="flex flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-2xl font-bold text-ink">{sel.referenceCode}</p>
                <p className="text-sm text-muted">{sel.fromOrgName} → {sel.toServiceName}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge tone={TONE[sel.status]}>{STATUS_LABEL[sel.status]}</Badge>
                <Badge tone={sel.urgency === "now" ? "red" : "pink"}>{URGENCY_LABEL[sel.urgency]}</Badge>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl bg-bg p-4 text-sm">
                <p className="mb-2 font-bold text-ink">{NEED_LABEL[sel.need]}</p>
                <p className={`flex items-center gap-2 ${sel.consent.route === "break_glass" ? "font-bold text-red-700" : "text-emerald-700"}`}>
                  <Icon name={sel.consent.route === "break_glass" ? "sos" : "verified"} size={16} /> {CONSENT_LABEL[sel.consent.route]}
                </p>
                {sel.consent.recordedBy && <p className="mt-1 text-xs text-muted">Recorded by {sel.consent.recordedBy}</p>}
                {sel.consent.justification && <p className="mt-1 text-xs text-red-700">Reason: {sel.consent.justification}</p>}
                {sel.declineReason && <p className="mt-2 text-xs text-red-700">Declined: {sel.declineReason}</p>}
              </div>

              <div className="rounded-xl bg-bg p-4 text-sm">
                {incoming ? (
                  sel.shared ? (
                    <>
                      <p className="mb-2 font-bold text-ink">Shared with you</p>
                      {sel.shared.area && <p>Area: {sel.shared.area}</p>}
                      {sel.shared.abuseType && <p className="capitalize">Type: {sel.shared.abuseType}</p>}
                      {sel.shared.details && <p className="text-muted">“{sel.shared.details}”</p>}
                      {sel.shared.callbackPhone && <p>Callback: {sel.shared.callbackPhone}</p>}
                      {sel.shared.location && <p>Location: {sel.shared.location.precision === "exact" ? `${sel.shared.location.lat.toFixed(4)}, ${sel.shared.location.lng.toFixed(4)}` : "area only"}</p>}
                      <p className="mt-2 text-xs text-muted">Not shared: {Object.keys(FIELD_LABEL).filter((f) => !sel.shareFields.includes(f as never)).map((f) => FIELD_LABEL[f as keyof typeof FIELD_LABEL]).join(", ") || "—"}</p>
                    </>
                  ) : <p className="text-muted">Access ended – nothing is shared any more.</p>
                ) : (
                  <>
                    <p className="mb-2 font-bold text-ink">You shared</p>
                    <p>{sel.shareFields.map((f) => FIELD_LABEL[f]).join(", ")}</p>
                    {sel.status === "awaiting_consent" && <p className="mt-2 text-amber-700">Waiting for her answer in the app. {sel.toServiceName} sees nothing yet.</p>}
                    {sel.status === "consent_declined" && <p className="mt-2 font-semibold text-ink">She said no. Do not contact {sel.toServiceName} about her.</p>}
                    {sel.status === "withdrawn" && <p className="mt-2 font-semibold text-ink">She withdrew consent. {sel.toServiceName} has lost access.</p>}
                    {sel.status === "declined" && <p className="mt-2 text-ink">Refer to another organisation from the Alerts &amp; reports page.</p>}
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {incoming && sel.status === "sent" && (
                <>
                  <Button icon="check" onClick={() => act("accept")}>Accept</Button>
                  <select value={reason} onChange={(e) => setReason(e.target.value)} className={`${inputCls} w-auto`}>
                    {DECLINE_REASONS.map((r) => <option key={r}>{r}</option>)}
                  </select>
                  <Button variant="danger" onClick={() => act("decline")}>Decline</Button>
                </>
              )}
              {incoming && sel.status === "accepted" && <Button icon="verified" onClick={() => act("arrived")}>She arrived</Button>}
              {["awaiting_consent", "sent", "accepted", "arrived"].includes(sel.status) && <Button variant="ghost" onClick={() => act("close")}>Close referral</Button>}
            </div>

            <div>
              <p className="mb-2 text-sm font-bold text-ink">Coordination ({account.orgName.split(" (")[0]} ↔ {incoming ? sel.fromOrgName.split(" (")[0] : sel.toServiceName.split(" (")[0]})</p>
              <div className="flex max-h-72 flex-col gap-2 overflow-y-auto rounded-xl bg-bg p-3">
                {sel.messages.length === 0 && <p className="text-center text-xs text-muted">No messages yet.</p>}
                {sel.messages.map((m) => {
                  const mine = m.fromOrgName === account.orgName;
                  return (
                    <div key={m.id} className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${mine ? "self-end bg-primary text-white" : "self-start bg-white shadow-sm"}`}>
                      <p>{m.text}</p>
                      <p className={`mt-1 text-[10px] ${mine ? "text-white/70" : "text-muted"}`}>{m.fromOrgName.split(" (")[0]} · {time(m.at)}</p>
                    </div>
                  );
                })}
              </div>
              {live ? (
                <>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {MESSAGE_TEMPLATES.map((t) => (
                      <button key={t} onClick={() => send({ template: t })} className="rounded-full border border-line bg-white px-3 py-1 text-xs hover:border-primary">{t}</button>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input value={text} onChange={(e) => setText(e.target.value)} maxLength={280} onKeyDown={(e) => e.key === "Enter" && text.trim() && send({ text })}
                      placeholder="Short note – no names, phone numbers or addresses" className={inputCls} />
                    <Button onClick={() => send({ text })} disabled={!text.trim()}>Send</Button>
                  </div>
                  <p className="mt-1 text-xs text-muted">Shelter addresses and phone numbers are never written here – call the desk.</p>
                </>
              ) : <p className="mt-2 text-xs text-muted">Messaging is closed for this referral.</p>}
              <ErrorNote message={error} />
            </div>

            <div>
              <p className="mb-2 text-sm font-bold text-ink">History</p>
              <ol className="space-y-1 text-xs text-muted">
                {sel.history.map((h, i) => <li key={i}>{time(h.at)} · {STATUS_LABEL[h.status]} · {h.by.split(" (")[0]}</li>)}
              </ol>
            </div>
          </Card>
        ) : (
          <Card className="flex items-center justify-center text-sm text-muted">Select a referral.</Card>
        )}
      </div>
    </>
  );
}
