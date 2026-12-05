"use client";
// First-time setup. NOT registration: no name, phone number or email.
// She creates a PIN, an emergency (duress) PIN, a secret code phrase, her area and who she trusts.
import { DEMO_MODE } from "@/lib/demoMode";
import BrandMark from "@/components/shared/BrandMark";
import { useState } from "react";
import Icon from "@/components/shared/Icon";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";
import RecipientPicker from "./RecipientPicker";
import RegionSelect from "./RegionSelect";
import { api } from "@/lib/api";
import { DEMO_DEVICE } from "@/lib/demo";
import { setDeviceKey } from "@/lib/device";
import { t } from "@/lib/i18n";
import type { Lang, Recipient } from "@/lib/types";

type Step = "welcome" | "pin" | "pin2" | "duress" | "code" | "area" | "trust" | "recovery" | "showCode" | "restore";
const ORDER: Step[] = ["pin", "pin2", "duress", "code", "area", "trust", "recovery"];

function PinDots({ onDone }: { onDone: (pin: string) => void }) {
  const [pin, setPin] = useState("");
  const press = (d: string) => {
    const next = (pin + d).slice(0, 4);
    setPin(next);
    if (next.length === 4) setTimeout(() => { onDone(next); setPin(""); }, 120);
  };
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex gap-3">
        {[0, 1, 2, 3].map((i) => <span key={i} className={`h-4 w-4 rounded-full ${i < pin.length ? "bg-primary" : "bg-line"}`} />)}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} onClick={() => press(d)} className="h-14 w-14 rounded-full bg-white text-xl shadow-sm active:bg-secondary">{d}</button>
        ))}
        <span />
        <button onClick={() => press("0")} className="h-14 w-14 rounded-full bg-white text-xl shadow-sm active:bg-secondary">0</button>
        <button onClick={() => setPin(pin.slice(0, -1))} className="flex h-14 w-14 items-center justify-center text-primary"><Icon name="backspace" /></button>
      </div>
    </div>
  );
}

export default function Setup({
  lang, setLang, onCancel, onReady,
}: { lang: Lang; setLang: (l: Lang) => void; onCancel: () => void; onReady: (profileId: string | null) => void }) {
  const [step, setStep] = useState<Step>("welcome");
  const [pin, setPin] = useState("");
  const [duress, setDuress] = useState("");
  const [code, setCode] = useState("");
  const [regionId, setRegionId] = useState("bole");
  const [trust, setTrust] = useState<Recipient[]>(["police", "one_stop_centre"]);
  const [wantsRecovery, setWantsRecovery] = useState(true);
  const [recovery, setRecovery] = useState("");
  const [profileId, setProfileId] = useState<string | null>(null);
  const [restoreCode, setRestoreCode] = useState("");
  const [restorePin, setRestorePin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const idx = ORDER.indexOf(step);
  const next = () => { setError(""); setStep(ORDER[idx + 1]); };

  async function finish() {
    setBusy(true);
    setError("");
    try {
      const r = await api.setupProfile({ pin, duressPin: duress, codeWord: code, homeRegionId: regionId, defaultRecipients: trust, wantsRecovery });
      setDeviceKey(r.deviceKey);
      setProfileId(r.profileId);
      if (r.recoveryCode) { setRecovery(r.recoveryCode); setStep("showCode"); } else onReady(r.profileId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally { setBusy(false); }
  }

  async function restore() {
    setBusy(true);
    setError("");
    try {
      const r = await api.restoreProfile(restoreCode, restorePin);
      setDeviceKey(r.deviceKey);
      onReady(r.profileId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally { setBusy(false); }
  }

  const btn = "w-full rounded-2xl bg-primary py-3.5 font-bold text-white disabled:opacity-40";
  const ghost = "w-full rounded-2xl py-3 text-sm font-semibold text-primary";

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-5 p-6">
      <header className="flex items-center justify-between">
        <span className="flex items-center gap-2 font-bold"><BrandMark size={30} /> ከለላ Kelela</span>
        <LanguageSwitcher lang={lang} setLang={setLang} />
      </header>
      {idx >= 0 && (
        <div className="flex gap-1">{ORDER.map((s, i) => <span key={s} className={`h-1.5 flex-1 rounded-full ${i <= idx ? "bg-primary" : "bg-line"}`} />)}</div>
      )}

      {step === "welcome" && (
        <section className="flex flex-1 flex-col gap-5">
          <h2 className="text-2xl font-bold">{t(lang, "setup.welcomeTitle")}</h2>
          <ul className="flex flex-col gap-3 text-sm">
            {(["setup.w1", "setup.w2", "setup.w3"] as const).map((k, i) => (
              <li key={k} className="flex gap-3 rounded-2xl bg-white p-4 shadow-sm">
                <Icon name={(["anonymous", "key", "lock"] as const)[i]} className="shrink-0 text-primary" /> {t(lang, k)}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-2">
            <button onClick={() => setStep("pin")} className={btn}>{t(lang, "setup.start")}</button>
            <button onClick={() => setStep("restore")} className={ghost}>{t(lang, "setup.haveCode")}</button>
            {DEMO_MODE && (
              <button onClick={() => { setDeviceKey(DEMO_DEVICE); onReady(null); }} className="text-xs text-muted underline">
                Dev only: use the demo profile (PIN 1234 · duress 0000 · &quot;red tomatoes&quot;)
              </button>
            )}
            <button onClick={onCancel} className="text-xs text-muted">{t(lang, "pin.cancel")}</button>
          </div>
        </section>
      )}

      {step === "pin" && (
        <section className="flex flex-col items-center gap-4 text-center">
          <h2 className="text-xl font-bold">{t(lang, "setup.pinTitle")}</h2>
          <p className="text-sm text-muted">{t(lang, "setup.pinBody")}</p>
          <PinDots onDone={(p) => { setPin(p); next(); }} />
        </section>
      )}

      {step === "pin2" && (
        <section className="flex flex-col items-center gap-4 text-center">
          <h2 className="text-xl font-bold">{t(lang, "setup.pin2Title")}</h2>
          <p className="h-5 text-sm text-accent-strong">{error}</p>
          <PinDots onDone={(p) => { if (p === pin) next(); else { setError(t(lang, "setup.pinMismatch")); setStep("pin"); } }} />
        </section>
      )}

      {step === "duress" && (
        <section className="flex flex-col items-center gap-4 text-center">
          <h2 className="text-xl font-bold">{t(lang, "setup.duressTitle")}</h2>
          <p className="rounded-2xl bg-secondary p-4 text-left text-sm">{t(lang, "setup.duressBody")}</p>
          <p className="h-5 text-sm text-accent-strong">{error}</p>
          <PinDots onDone={(p) => { if (p === pin) setError(t(lang, "setup.duressSame")); else { setDuress(p); next(); } }} />
        </section>
      )}

      {step === "code" && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">{t(lang, "setup.codeTitle")}</h2>
          <p className="text-sm">{t(lang, "setup.codeBody")}</p>
          <input value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" placeholder={t(lang, "setup.codePlaceholder")}
            className="rounded-2xl border border-line bg-white px-4 py-3" />
          <p className="text-xs text-muted">{t(lang, "setup.codeHint")}</p>
          <button disabled={code.trim().split(/\s+/).length < 2 || code.trim().length < 6} onClick={next} className={btn}>{t(lang, "setup.next")}</button>
        </section>
      )}

      {step === "area" && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">{t(lang, "setup.areaTitle")}</h2>
          <p className="text-sm">{t(lang, "setup.areaBody")}</p>
          <RegionSelect lang={lang} value={regionId} onChange={setRegionId} />
          <button onClick={next} className={btn}>{t(lang, "setup.next")}</button>
        </section>
      )}

      {step === "trust" && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">{t(lang, "setup.trustTitle")}</h2>
          <p className="text-sm">{t(lang, "setup.trustBody")}</p>
          <RecipientPicker lang={lang} value={trust} onChange={setTrust} />
          <button disabled={trust.length === 0} onClick={next} className={btn}>{t(lang, "setup.next")}</button>
        </section>
      )}

      {step === "recovery" && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">{t(lang, "setup.recoveryTitle")}</h2>
          <p className="text-sm">{t(lang, "setup.recoveryBody")}</p>
          <label className="flex gap-3 rounded-2xl bg-white p-4 text-sm shadow-sm">
            <input type="checkbox" checked={wantsRecovery} onChange={(e) => setWantsRecovery(e.target.checked)} className="h-5 w-5 accent-primary" />
            {t(lang, "setup.recoveryOpt")}
          </label>
          {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button disabled={busy} onClick={finish} className={btn}>{t(lang, "setup.finish")}</button>
        </section>
      )}

      {step === "showCode" && (
        <section className="flex flex-col gap-4 text-center">
          <Icon name="verified" size={44} className="mx-auto text-primary" />
          <h2 className="text-xl font-bold">{t(lang, "setup.codeShownTitle")}</h2>
          <p className="rounded-2xl bg-white p-5 font-mono text-2xl font-bold tracking-widest shadow-sm">{recovery}</p>
          <p className="text-sm">{t(lang, "setup.codeShownBody")}</p>
          <button onClick={() => onReady(profileId)} className={btn}>{t(lang, "setup.wroteIt")}</button>
        </section>
      )}

      {step === "restore" && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">{t(lang, "setup.restoreTitle")}</h2>
          <p className="text-sm">{t(lang, "setup.restoreBody")}</p>
          <input value={restoreCode} onChange={(e) => setRestoreCode(e.target.value.toUpperCase())} placeholder="XXXX-XXXX-XXXX" autoComplete="off"
            className="rounded-2xl border border-line bg-white px-4 py-3 font-mono tracking-widest" />
          <input value={restorePin} onChange={(e) => setRestorePin(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="PIN" inputMode="numeric" type="password" autoComplete="off"
            className="rounded-2xl border border-line bg-white px-4 py-3" />
          {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button disabled={busy || restoreCode.length < 12 || restorePin.length !== 4} onClick={restore} className={btn}>{t(lang, "setup.restore")}</button>
          <button onClick={() => { setError(""); setStep("welcome"); }} className={ghost}>{t(lang, "pin.cancel")}</button>
        </section>
      )}
    </main>
  );
}
