"use client";
import Icon from "@/components/shared/Icon";
import { useState } from "react";
import RecipientPicker from "./RecipientPicker";
import RegionSelect from "./RegionSelect";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { GeoPoint, Lang, Recipient, Service } from "@/lib/types";

// Location is requested ONLY here, ONLY when she presses send, and ONLY if she chose "exact".
function getExactLocation(): Promise<GeoPoint | null> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 },
    );
  });
}

export default function SosPanel({ lang, profileId }: { lang: Lang; profileId: string }) {
  const [recipients, setRecipients] = useState<Recipient[]>(["police", "one_stop_centre"]);
  const [precision, setPrecision] = useState<"exact" | "region">("region");
  const [regionId, setRegionId] = useState("bole");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<(Service & { distanceKm: number }) | null | undefined>(undefined);

  async function send() {
    setBusy(true);
    try {
      const exact = precision === "exact" ? await getExactLocation() : null;
      const res = await api.sendSos({
        profileId, regionId, recipients,
        location: exact ? { ...exact, precision: "exact" } : undefined,
      });
      setSent(res.assignedService ?? null);
    } finally {
      setBusy(false);
    }
  }

  if (sent !== undefined) {
    return (
      <section className="flex flex-col gap-4">
        <div className="rounded-3xl bg-accent-strong p-6 text-white">
          <p className="flex items-center gap-2 text-xl font-bold"><Icon name="check" size={24} /> {t(lang, "sos.sent")}</p>
          <p className="mt-1">{sent ? `${sent.name} (${sent.distanceKm} km)` : recipients.map((r) => t(lang, `rec.${r}`)).join(", ")}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-sm">{t(lang, "sos.callNow")}</p>
          <div className="mt-2 flex gap-2">
            <a href="tel:991" className="flex-1 rounded-xl bg-ink py-3 text-center font-bold text-white"><span className="inline-flex items-center gap-2"><Icon name="call" /> 991</span></a>
            <a href="tel:7711" className="flex-1 rounded-xl bg-ink py-3 text-center font-bold text-white"><span className="inline-flex items-center gap-2"><Icon name="call" /> 7711</span></a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <h2 className="flex items-center gap-2 text-xl font-bold"><Icon name="sos" size={24} /> {t(lang, "sos.title")}</h2>

      <div>
        <p className="mb-1 text-sm font-semibold">{t(lang, "sos.recipients")}</p>
        <RecipientPicker lang={lang} value={recipients} onChange={setRecipients} />
      </div>

      <div>
        <p className="mb-1 text-sm font-semibold">{t(lang, "sos.precision")}</p>
        <div className="flex flex-col gap-2">
          {(["region", "exact"] as const).map((p) => (
            <label key={p} className="flex items-center gap-2 rounded-xl bg-white p-3 text-sm shadow-sm">
              <input type="radio" checked={precision === p} onChange={() => setPrecision(p)} className="accent-primary" />
              {t(lang, p === "exact" ? "sos.exact" : "sos.region")}
            </label>
          ))}
        </div>
        <div className="mt-2"><RegionSelect lang={lang} value={regionId} onChange={setRegionId} /></div>
      </div>

      <button onClick={send} disabled={busy || recipients.length === 0}
        className="rounded-3xl bg-accent-strong py-6 text-xl font-bold text-white shadow-lg active:scale-95 disabled:opacity-40">
        {busy ? "…" : t(lang, "sos.send")}
      </button>
    </section>
  );
}
