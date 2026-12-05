"use client";
// Her cases: who knows, who is helping, and requests that need her permission.
// Visible only behind the PIN – no notifications are ever sent to her phone.
import { useState } from "react";
import Icon from "@/components/shared/Icon";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { Lang, MyCase, SurvivorReferral } from "@/lib/types";

const ACTIVE = ["sent", "accepted", "arrived"];
const short = (name: string) => name.split(" (")[0];

export default function MyCasePanel({
  lang, profileId, cases, setCases,
}: { lang: Lang; profileId: string; cases: MyCase[]; setCases: (c: MyCase[]) => void }) {
  const [busy, setBusy] = useState<string | null>(null);

  async function answer(r: SurvivorReferral, decision: "yes" | "no") {
    setBusy(r.id);
    try { setCases(await api.answerConsent(profileId, r.id, decision)); } finally { setBusy(null); }
  }
  async function withdraw(r: SurvivorReferral) {
    setBusy(r.id);
    try { setCases(await api.withdrawConsent(profileId, r.id)); } finally { setBusy(null); }
  }

  const pending = cases.flatMap((c) => c.referrals.filter((r) => r.status === "awaiting_consent").map((r) => ({ c, r })));

  return (
    <section className="flex flex-col gap-4">
      <h2 className="flex items-center gap-2 text-xl font-bold"><Icon name="shieldUser" size={24} /> {t(lang, "case.title")}</h2>

      {pending.map(({ c, r }) => (
        <div key={r.id} className="rounded-3xl border-2 border-accent bg-white p-5 shadow-sm">
          <p className="text-sm font-bold uppercase tracking-wide text-accent-strong">{t(lang, "case.requestTitle")}</p>
          <p className="mt-2 text-sm">{t(lang, "case.request", { from: short(r.fromOrgName), to: short(r.toServiceName), need: t(lang, `need.${r.need}`) })}</p>
          <p className="mt-2 text-xs text-muted">{t(lang, "case.shares")}: {r.shareFields.map((f) => t(lang, `field.${f}`)).join(", ")}</p>
          <p className="mt-1 font-mono text-xs text-muted">{t(lang, "case.ref")} {c.referenceCode}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button disabled={busy === r.id} onClick={() => answer(r, "yes")} className="rounded-2xl bg-primary py-3 font-bold text-white disabled:opacity-40">{t(lang, "case.yes")}</button>
            <button disabled={busy === r.id} onClick={() => answer(r, "no")} className="rounded-2xl bg-secondary py-3 font-bold text-primary disabled:opacity-40">{t(lang, "case.no")}</button>
          </div>
        </div>
      ))}

      {cases.length === 0 && <p className="rounded-2xl bg-white p-5 text-sm text-muted shadow-sm">{t(lang, "case.empty")}</p>}

      {cases.map((c) => (
        <div key={c.id} className="rounded-3xl bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="font-mono text-lg font-bold">{c.referenceCode}</p>
            <p className="text-xs text-muted">{new Date(c.createdAt).toLocaleDateString()}</p>
          </div>
          <p className="mt-2 text-xs text-muted">{t(lang, "case.chosen")}: {c.chosenRecipients.map((r) => t(lang, `rec.${r}`)).join(", ") || "—"}</p>
          {c.leadOrgName && <p className="mt-1 text-xs text-muted">{t(lang, "case.lead")}: <b className="text-ink">{short(c.leadOrgName)}</b></p>}

          {c.referrals.filter((r) => r.status !== "awaiting_consent").length > 0 && (
            <div className="mt-3 flex flex-col gap-2">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">{t(lang, "case.helpers")}</p>
              {c.referrals.filter((r) => r.status !== "awaiting_consent").map((r) => (
                <div key={r.id} className="rounded-2xl bg-bg p-3 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold">{short(r.toServiceName)}</p>
                    <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary">{t(lang, `rs.${r.status}`)}</span>
                  </div>
                  <p className="text-xs text-muted">{t(lang, `need.${r.need}`)}</p>
                  {r.consentRoute === "break_glass" && (
                    <p className="mt-2 rounded-xl bg-red-50 p-2 text-xs text-red-800">{t(lang, "case.emergency")} “{r.justification}”</p>
                  )}
                  {ACTIVE.includes(r.status) && (
                    <button disabled={busy === r.id} onClick={() => withdraw(r)} className="mt-2 text-xs font-semibold text-primary underline disabled:opacity-40">
                      {t(lang, "case.withdraw")}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
