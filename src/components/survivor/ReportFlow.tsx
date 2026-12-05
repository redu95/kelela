"use client";
import Icon from "@/components/shared/Icon";
import { useState } from "react";
import RecipientPicker from "./RecipientPicker";
import RegionSelect from "./RegionSelect";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { AbuseType, Lang, Recipient, Service } from "@/lib/types";

const TYPES: AbuseType[] = ["physical", "sexual", "emotional", "economic", "online", "other"];

export default function ReportFlow({ lang, profileId }: { lang: Lang; profileId: string }) {
  const [anonymous, setAnonymous] = useState(true);
  const [regionId, setRegionId] = useState("bole");
  const [abuseType, setAbuseType] = useState<AbuseType | null>(null);
  const [details, setDetails] = useState("");
  const [shareWith, setShareWith] = useState<Recipient[]>(["one_stop_centre"]);
  const [wantsCallback, setWantsCallback] = useState(false);
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ referenceCode: string; nearest: (Service & { distanceKm: number })[] } | null>(null);

  async function submit() {
    if (!abuseType) return;
    setBusy(true);
    try {
      const res = await api.createReport({
        profileId, // never shown to partners; lets her control her case
        regionId, abuseType, details: details || undefined, anonymous, shareWith,
        wantsCallback, callbackPhone: wantsCallback ? phone : undefined,
      });
      setDone(res);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <section className="flex flex-col gap-4">
        <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
          <p className="flex items-center justify-center gap-2 text-lg font-bold"><Icon name="check" size={22} /> {t(lang, "report.sent")}</p>
          <p className="mt-2 text-sm text-primary">{t(lang, "report.ref")}</p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-widest">{done.referenceCode}</p>
        </div>
        <p className="font-semibold">{t(lang, "report.nearest")}</p>
        {done.nearest.map((s) => (
          <div key={s.id} className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="font-semibold">{s.name}</p>
            <p className="text-sm text-primary">{s.distanceKm} km · {s.hours} · <Icon name="call" size={14} className="inline" /> {s.phone}</p>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">{t(lang, "report.title")}</h2>

      <label className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
        <span className="flex items-center gap-2"><Icon name="anonymous" /> {t(lang, "report.anonymous")}</span>
        <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="h-5 w-5 accent-primary" />
      </label>

      <div>
        <p className="mb-1 text-sm font-semibold">{t(lang, "report.region")}</p>
        <RegionSelect lang={lang} value={regionId} onChange={setRegionId} />
      </div>

      <div>
        <p className="mb-1 text-sm font-semibold">{t(lang, "report.type")}</p>
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map((x) => (
            <button key={x} onClick={() => setAbuseType(x)}
              className={`rounded-xl border p-2 text-sm ${abuseType === x ? "border-primary bg-primary text-white" : "border-line bg-white"}`}>
              {t(lang, `abuse.${x}`)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1 text-sm font-semibold">{t(lang, "report.details")}</p>
        <textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={3} maxLength={1000} autoComplete="off"
          className="w-full rounded-xl border border-line p-3 text-sm" />
      </div>

      <div>
        <p className="mb-1 text-sm font-semibold">{t(lang, "report.shareWith")}</p>
        <RecipientPicker lang={lang} value={shareWith} onChange={setShareWith} />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={wantsCallback} onChange={(e) => setWantsCallback(e.target.checked)} className="h-4 w-4 accent-primary" />
        {t(lang, "report.callback")}
      </label>
      {wantsCallback && (
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t(lang, "report.phone")} inputMode="tel" autoComplete="off"
          className="rounded-xl border border-line px-3 py-2" />
      )}

      <button onClick={submit} disabled={!abuseType || shareWith.length === 0 || busy}
        className="rounded-2xl bg-primary py-3 font-semibold text-white disabled:opacity-40">
        {t(lang, "report.submit")}
      </button>
    </section>
  );
}
