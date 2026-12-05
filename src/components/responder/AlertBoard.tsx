"use client";

// What a police station / One-Stop Centre would see. Polls every 3 s.
// Shows ONLY the fields she consented to share with this recipient type.
import Icon from "@/components/shared/Icon";
import { useEffect, useState } from "react";
import SyntheticBadge from "@/components/shared/SyntheticBadge";
import { api } from "@/lib/api";
import services from "@/data/services.json";
import regions from "@/data/regions.json";
import type { Alert, Recipient, Region, Report, Service } from "@/lib/types";

const AS_OPTIONS: { id: Recipient; label: string }[] = [
  { id: "police", label: "Police" },
  { id: "one_stop_centre", label: "One-Stop Centre" },
  { id: "legal_aid", label: "Legal aid" },
  { id: "shelter", label: "Shelter" },
];
const TRIGGER_LABEL: Record<Alert["trigger"], string> = {
  sos_button: "SOS button",
  code_word: "Silent code word",
  duress_pin: "Duress PIN (forced to open app)",
};
const STATUS_NEXT: Partial<Record<Alert["status"], Alert["status"]>> = {
  new: "acknowledged", acknowledged: "dispatched", dispatched: "closed",
};

const regionName = (id: string) => (regions as Region[]).find((r) => r.id === id)?.name.en ?? id;
const serviceName = (id?: string) => (services as Service[]).find((s) => s.id === id)?.name ?? "—";

export default function AlertBoard() {
  const [as, setAs] = useState<Recipient>("police");
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [reports, setReports] = useState<Report[]>([]);

  useEffect(() => {
    let alive = true;
    const load = () => api.alerts(as).then((d) => { if (alive) { setAlerts(d.alerts); setReports(d.reports); } }).catch(() => {});
    load();
    const id = setInterval(load, 3000);
    return () => { alive = false; clearInterval(id); };
  }, [as]);

  async function advance(a: Alert) {
    const next = STATUS_NEXT[a.status];
    if (!next) return;
    const updated = await api.setAlertStatus(a.id, next);
    setAlerts((xs) => xs.map((x) => (x.id === a.id ? updated : x)));
  }

  const fresh = alerts.filter((a) => a.status === "new").length;

  return (
    <div className="mx-auto max-w-5xl p-6 text-slate-800">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold"><Icon name="shield" size={28} /> Kelela Responder Dashboard <SyntheticBadge /></h1>
          <p className="text-sm text-slate-500">Verified organisations only. You see only what the survivor chose to share.</p>
        </div>
        <select value={as} onChange={(e) => setAs(e.target.value as Recipient)} className="rounded-lg border px-3 py-2">
          {AS_OPTIONS.map((o) => <option key={o.id} value={o.id}>Viewing as: {o.label}</option>)}
        </select>
      </header>

      <h2 className="mb-3 text-lg font-semibold">
        Alerts {fresh > 0 && <span className="ml-2 animate-pulse rounded-full bg-red-600 px-2 py-0.5 text-sm text-white">{fresh} new</span>}
      </h2>
      <div className="mb-8 grid gap-3 md:grid-cols-2">
        {alerts.length === 0 && <p className="text-sm text-slate-500">No alerts.</p>}
        {alerts.map((a) => (
          <div key={a.id} className={`rounded-xl border-l-4 bg-white p-4 shadow ${a.status === "new" ? "border-red-600" : "border-slate-300"}`}>
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 font-semibold"><Icon name={a.trigger === "code_word" ? "key" : a.trigger === "duress_pin" ? "lock" : "sos"} /> {TRIGGER_LABEL[a.trigger]}</p>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs uppercase">{a.status}</span>
            </div>
            <p className="mt-1 text-sm"><Icon name="location" size={14} className="inline" /> {regionName(a.regionId)}
              {a.location
                ? ` · ${a.location.precision === "exact" ? `exact ${a.location.lat.toFixed(4)}, ${a.location.lng.toFixed(4)}` : "area only"}`
                : " · location expired/removed"}
            </p>
            <p className="text-sm"><Icon name="service" size={14} className="inline" /> Assigned: {serviceName(a.assignedServiceId)}</p>
            <p className="text-xs text-slate-500">{new Date(a.createdAt).toLocaleTimeString()} · location expires {new Date(a.expiresAt).toLocaleString()}</p>
            {STATUS_NEXT[a.status] && (
              <button onClick={() => advance(a)} className="mt-3 rounded-lg bg-slate-800 px-3 py-1.5 text-sm text-white">
                Mark {STATUS_NEXT[a.status]}
              </button>
            )}
          </div>
        ))}
      </div>

      <h2 className="mb-3 text-lg font-semibold">Reports shared with you</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {reports.length === 0 && <p className="text-sm text-slate-500">No reports.</p>}
        {reports.map((r) => (
          <div key={r.id} className="rounded-xl bg-white p-4 shadow">
            <p className="font-mono font-semibold">{r.referenceCode}</p>
            <p className="text-sm">Type: {r.abuseType} · Area: {regionName(r.regionId)} · {r.anonymous ? "Anonymous" : "Identified"}</p>
            {r.details && <p className="mt-1 text-sm text-slate-600">“{r.details}”</p>}
            <p className="text-sm">{r.wantsCallback ? `Call back: ${r.callbackPhone}` : "No callback requested"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
