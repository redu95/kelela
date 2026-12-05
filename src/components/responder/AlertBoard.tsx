"use client";

// What a police station / One-Stop Centre / legal aid / shelter sees. Polls every 3 s.
// The server only returns items the survivor chose to share with THIS type of organisation.
import { useEffect, useState } from "react";
import Icon, { type IconName } from "@/components/shared/Icon";
import { Badge, Button, Card, PageHeader, StatCard } from "@/components/portal/ui";
import { api } from "@/lib/api";
import { ROLE_LABEL } from "@/lib/roles";
import { STATUS_LABEL } from "@/lib/referralText";
import ReferralForm, { type CaseRef } from "./ReferralForm";
import services from "@/data/services.json";
import regions from "@/data/regions.json";
import type { Alert, PartnerReferral, PublicOrgAccount, Region, Report, Service } from "@/lib/types";

const TRIGGER: Record<Alert["trigger"], { label: string; icon: IconName; hint: string }> = {
  sos_button: { label: "SOS button", icon: "sos", hint: "She pressed SOS in the app." },
  code_word: { label: "Silent code word", icon: "key", hint: "She typed her secret phrase. Do not call her phone first – the abuser may be near." },
  duress_pin: { label: "Duress PIN", icon: "lock", hint: "Someone forced her to open the app. Treat as high risk; do not contact her phone." },
};
const STATUS_NEXT: Partial<Record<Alert["status"], Alert["status"]>> = { new: "acknowledged", acknowledged: "dispatched", dispatched: "closed" };
const STATUS_TONE = { new: "red", acknowledged: "amber", dispatched: "pink", closed: "grey" } as const;

const regionName = (id: string) => (regions as Region[]).find((r) => r.id === id)?.name.en ?? id;
const serviceName = (id?: string) => (services as Service[]).find((s) => s.id === id)?.name ?? "—";
const ago = (iso: string) => {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`;
};

export default function AlertBoard({ account }: { account: PublicOrgAccount }) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [showClosed, setShowClosed] = useState(false);
  const [refs, setRefs] = useState<PartnerReferral[]>([]);
  const [referring, setReferring] = useState<CaseRef | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    let alive = true;
    const load = () => {
      api.alerts().then((d) => { if (alive) { setAlerts(d.alerts); setReports(d.reports); } }).catch(() => {});
      api.referrals().then((d) => { if (alive) setRefs([...d.outgoing, ...d.incoming]); }).catch(() => {});
    };
    load();
    const id = setInterval(load, 3000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  async function advance(a: Alert) {
    const next = STATUS_NEXT[a.status];
    if (!next) return;
    const updated = await api.setAlertStatus(a.id, next);
    setAlerts((xs) => xs.map((x) => (x.id === a.id ? updated : x)));
  }

  const caseRefs = (id: string) => refs.filter((r) => r.caseId === id);
  const ReferLine = ({ id }: { id: string }) => (
    <>
      {caseRefs(id).map((r) => (
        <p key={r.id} className="flex items-center gap-2 text-xs text-muted">
          <Icon name="users" size={14} /> {r.direction === "outgoing" ? `→ ${r.toServiceName.split(" (")[0]}` : `← from ${r.fromOrgName.split(" (")[0]}`}: <b className="text-ink">{STATUS_LABEL[r.status]}</b>
        </p>
      ))}
    </>
  );

  const open = alerts.filter((a) => a.status !== "closed");
  const fresh = alerts.filter((a) => a.status === "new").length;
  const shown = showClosed ? alerts : open;

  return (
    <>
      <PageHeader title="Alerts & reports"
        subtitle={`Signed in as ${ROLE_LABEL[account.role]}. You only see what survivors chose to share with ${ROLE_LABEL[account.role]} partners.`}
        action={fresh > 0 ? <span className="animate-pulse rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white">{fresh} new alert{fresh > 1 ? "s" : ""}</span> : undefined} />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="New alerts" value={fresh} icon="sos" tone="red" />
        <StatCard label="Open alerts" value={open.length} icon="clock" tone="amber" />
        <StatCard label="Reports shared with you" value={reports.length} icon="report" />
      </div>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-bold text-ink">Alerts</h2>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} className="accent-primary" /> Show closed
        </label>
      </div>
      <div className="mb-10 grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {shown.length === 0 && <Card className="text-sm text-muted">No alerts right now.</Card>}
        {shown.map((a) => {
          const t = TRIGGER[a.trigger];
          return (
            <Card key={a.id} className={`border-l-4 ${a.status === "new" ? "border-l-red-600" : "border-l-line"}`}>
              <div className="flex items-start justify-between gap-2">
                <p className="flex items-center gap-2 font-bold text-ink"><Icon name={t.icon} className="text-primary" /> {t.label}</p>
                <Badge tone={STATUS_TONE[a.status]}>{a.status}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted">{t.hint}</p>
              <div className="mt-3 space-y-1 text-sm">
                <p className="flex items-center gap-2"><Icon name="location" size={16} className="text-muted" />
                  {regionName(a.regionId)}
                  {a.location
                    ? a.location.precision === "exact"
                      ? <a className="font-semibold text-primary underline" target="_blank" rel="noreferrer"
                          href={`https://www.openstreetmap.org/?mlat=${a.location.lat}&mlon=${a.location.lng}#map=17/${a.location.lat}/${a.location.lng}`}>
                          exact location
                        </a>
                      : <span className="text-muted">(area only)</span>
                    : <span className="text-muted">(location removed)</span>}
                </p>
                <p className="flex items-center gap-2"><Icon name="service" size={16} className="text-muted" /> {serviceName(a.assignedServiceId)}</p>
                <p className="flex items-center gap-2 text-muted"><Icon name="clock" size={16} /> {ago(a.createdAt)} · location expires {new Date(a.expiresAt).toLocaleString()}</p>
                <p className="flex items-center gap-2 text-muted"><Icon name="key" size={16} /> Ref <span className="font-mono font-semibold text-ink">{a.referenceCode}</span>
                  {a.leadOrgName && <> · Lead: <b className="text-ink">{a.leadOrgName.split(" (")[0]}</b></>}</p>
                <ReferLine id={a.id} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {STATUS_NEXT[a.status] && <Button small icon="check" onClick={() => advance(a)}>Mark {STATUS_NEXT[a.status]}</Button>}
                {a.status !== "closed" && (
                  <Button small variant="soft" icon="users"
                    onClick={() => setReferring({ kind: "alert", id: a.id, referenceCode: a.referenceCode, regionId: a.regionId, chosen: a.recipients })}>
                    Refer
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <h2 className="mb-3 text-xl font-bold text-ink">Reports shared with you</h2>
      <Card className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg text-xs uppercase tracking-wider text-muted">
              <tr><th className="px-4 py-3">Reference</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Area</th><th className="px-4 py-3">Identity</th><th className="px-4 py-3">Details</th><th className="px-4 py-3">Callback</th><th className="px-4 py-3">Received</th><th className="px-4 py-3" /></tr>
            </thead>
            <tbody>
              {reports.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-muted">No reports shared with you yet.</td></tr>}
              {reports.map((r) => (
                <tr key={r.id} className="border-t border-line align-top">
                  <td className="px-4 py-3 font-mono font-semibold">{r.referenceCode}</td>
                  <td className="px-4 py-3 capitalize">{r.abuseType}</td>
                  <td className="px-4 py-3">{regionName(r.regionId)}</td>
                  <td className="px-4 py-3">{r.anonymous ? <Badge tone="grey">Anonymous</Badge> : <Badge>Identified</Badge>}</td>
                  <td className="max-w-xs px-4 py-3 text-muted">{r.details ?? "—"}</td>
                  <td className="px-4 py-3">{r.wantsCallback ? r.callbackPhone : "No"}</td>
                  <td className="px-4 py-3 text-xs text-muted">{ago(r.createdAt)}{r.leadOrgName && <p>Lead: {r.leadOrgName.split(" (")[0]}</p>}<ReferLine id={r.id} /></td>
                  <td className="px-4 py-3 text-right">
                    <Button small variant="soft" icon="users"
                      onClick={() => setReferring({ kind: "report", id: r.id, referenceCode: r.referenceCode, regionId: r.regionId, chosen: r.shareWith })}>
                      Refer
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {referring && (
        <ReferralForm account={account} caseRef={referring} onClose={() => setReferring(null)}
          onDone={(msg) => { setReferring(null); setToast(msg); setTimeout(() => setToast(""), 5000); }} />
      )}
      {toast && <div className="fixed bottom-6 right-6 z-50 max-w-sm rounded-2xl bg-ink px-5 py-4 text-sm text-white shadow-2xl">{toast}</div>}
    </>
  );
}
