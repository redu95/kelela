"use client";
// Refer a case to another verified organisation. Consent decides what happens next.
import { useMemo, useState } from "react";
import Icon from "@/components/shared/Icon";
import { Button, ErrorNote, Field, Modal, inputCls } from "@/components/portal/ui";
import { api } from "@/lib/api";
import { nearestServices, regionCenter } from "@/lib/geo";
import { FIELD_LABEL, NEED_LABEL, URGENCY_LABEL } from "@/lib/referralText";
import { ROLE_LABEL } from "@/lib/roles";
import type { PublicOrgAccount, Recipient, ReferralNeed, ReferralUrgency, ServiceType, ShareField } from "@/lib/types";

export interface CaseRef {
  kind: "alert" | "report";
  id: string;
  referenceCode: string;
  regionId: string;
  chosen: Recipient[];
}

const NEED_TO_TYPE: Record<ReferralNeed, ServiceType> = {
  safe_accommodation: "shelter", medical: "one_stop_centre", counselling: "one_stop_centre", legal: "legal_aid", protection: "police",
};
const FIELDS_BY_KIND: Record<CaseRef["kind"], ShareField[]> = {
  report: ["reference", "area", "abuse_type", "details", "callback_phone"],
  alert: ["reference", "area", "location"],
};

export default function ReferralForm({
  account, caseRef, onClose, onDone,
}: { account: PublicOrgAccount; caseRef: CaseRef; onClose: () => void; onDone: (msg: string) => void }) {
  const [need, setNeed] = useState<ReferralNeed>("safe_accommodation");
  const [toServiceId, setTo] = useState("");
  const [urgency, setUrgency] = useState<ReferralUrgency>("today");
  const [fields, setFields] = useState<ShareField[]>(["reference", "area"]);
  const [route, setRoute] = useState<"in_app" | "verbal" | "break_glass">("in_app");
  const [verbal, setVerbal] = useState(false);
  const [why, setWhy] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const type = NEED_TO_TYPE[need];
  const options = useMemo(
    () => nearestServices(regionCenter(caseRef.regionId), [type], 6).filter((s) => s.id !== account.serviceId),
    [caseRef.regionId, type, account.serviceId],
  );
  const target = options.find((s) => s.id === toServiceId) ?? options[0];
  const alreadyChosen = caseRef.chosen.includes(type);

  async function send() {
    if (!target) return;
    setBusy(true);
    setError("");
    try {
      const r = await api.createReferral({
        caseKind: caseRef.kind, caseId: caseRef.id, toServiceId: target.id, need,
        urgency: route === "break_glass" && !alreadyChosen ? "now" : urgency,
        shareFields: fields,
        consentRoute: alreadyChosen ? undefined : route,
        verbalConfirmed: verbal, justification: why,
      });
      onDone(r.status === "awaiting_consent"
        ? `Consent request sent to her app. ${target.name} sees nothing until she says yes.`
        : `Referral sent to ${target.name}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send.");
      setBusy(false);
    }
  }

  return (
    <Modal open title={`Refer case ${caseRef.referenceCode}`} onClose={onClose}>
      <div className="flex flex-col gap-5">
        <Field label="What does she need?">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(NEED_LABEL) as ReferralNeed[]).map((n) => (
              <button key={n} type="button" onClick={() => { setNeed(n); setTo(""); }}
                className={`rounded-full border px-3 py-1.5 text-sm ${need === n ? "border-primary bg-primary text-white" : "border-line"}`}>{NEED_LABEL[n]}</button>
            ))}
          </div>
        </Field>

        <Field label={`Refer to (${ROLE_LABEL[type]}, nearest first)`}>
          {options.length === 0 ? <p className="text-sm text-muted">No other verified organisation of this type.</p> : (
            <select value={target?.id ?? ""} onChange={(e) => setTo(e.target.value)} className={inputCls}>
              {options.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.distanceKm} km</option>)}
            </select>
          )}
        </Field>

        <Field label="Urgency">
          <div className="flex gap-2">
            {(Object.keys(URGENCY_LABEL) as ReferralUrgency[]).map((u) => (
              <button key={u} type="button" onClick={() => setUrgency(u)}
                className={`rounded-full border px-3 py-1.5 text-sm ${urgency === u ? "border-primary bg-primary text-white" : "border-line"}`}>{URGENCY_LABEL[u]}</button>
            ))}
          </div>
        </Field>

        <Field label="Share only what they need" hint="Reference code is always shared. Less is safer.">
          <div className="grid gap-1.5 sm:grid-cols-2">
            {FIELDS_BY_KIND[caseRef.kind].map((f) => (
              <label key={f} className="flex items-center gap-2 text-sm">
                <input type="checkbox" disabled={f === "reference"} checked={fields.includes(f)} className="accent-primary"
                  onChange={(e) => setFields(e.target.checked ? [...fields, f] : fields.filter((x) => x !== f))} />
                {FIELD_LABEL[f]}
              </label>
            ))}
          </div>
        </Field>

        <div className="rounded-2xl border border-line p-4">
          <p className="mb-2 flex items-center gap-2 text-sm font-bold text-ink"><Icon name="shieldUser" size={18} /> Her consent</p>
          {alreadyChosen ? (
            <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
              <Icon name="verified" size={18} /> She already chose {ROLE_LABEL[type]} for this case. The referral is sent straight away.
            </p>
          ) : (
            <div className="flex flex-col gap-2 text-sm">
              <p className="text-muted">She did not choose {ROLE_LABEL[type]}. They see nothing until she agrees.</p>
              <label className="flex gap-2"><input type="radio" checked={route === "in_app"} onChange={() => setRoute("in_app")} className="accent-primary" />
                <span><b>Ask her in the app</b> – silent request inside Kelela, no notification on her phone.</span></label>
              <label className="flex gap-2"><input type="radio" checked={route === "verbal"} onChange={() => setRoute("verbal")} className="accent-primary" />
                <span><b>She agreed verbally</b> – I am with her or on the phone with her now.</span></label>
              {route === "verbal" && (
                <label className="ml-6 flex gap-2 rounded-xl bg-secondary p-2"><input type="checkbox" checked={verbal} onChange={(e) => setVerbal(e.target.checked)} className="accent-primary" />
                  I confirm she agreed to share the ticked fields with {target?.name ?? "them"}. My organisation&apos;s name is recorded.</label>
              )}
              <label className="flex gap-2"><input type="radio" checked={route === "break_glass"} onChange={() => setRoute("break_glass")} className="accent-primary" />
                <span><b className="text-red-700">Emergency – her life is in danger and she can&apos;t answer</b></span></label>
              {route === "break_glass" && (
                <div className="ml-6 flex flex-col gap-1">
                  <textarea value={why} onChange={(e) => setWhy(e.target.value)} rows={2} placeholder="Why can't this wait for her consent? (required)" className={inputCls} />
                  <p className="text-xs text-red-700">Sent with urgency NOW. Flagged to the Kelela admin, and she will see this reason in her app.</p>
                </div>
              )}
            </div>
          )}
        </div>

        <ErrorNote message={error} />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button icon="add" onClick={send} disabled={busy || !target}>
            {alreadyChosen || route !== "in_app" ? "Send referral" : "Ask for her consent"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
