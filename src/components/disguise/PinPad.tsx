"use client";
import Icon from "@/components/shared/Icon";
import { useState } from "react";
import { api } from "@/lib/api";
import { clearDeviceKey } from "@/lib/device";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

const MAX_TRIES = 3;

export default function PinPad({
  lang, deviceKey, onCancel, onUnlocked, onDecoy, onUnknownDevice,
}: {
  lang: Lang; deviceKey: string; onCancel: () => void; onUnlocked: (profileId: string) => void; onDecoy: () => void; onUnknownDevice: () => void;
}) {
  const [pin, setPin] = useState("");
  const [wrong, setWrong] = useState(false);
  const [tries, setTries] = useState(0);

  async function submit(p: string) {
    const res = await api.unlock(deviceKey, p).catch(() => ({ result: "invalid" as const }));
    if (res.result === "ok") return onUnlocked(res.profileId);
    if (res.result === "unknown_device") { clearDeviceKey(); return onUnknownDevice(); }
    if (res.result === "decoy") return onDecoy();
    setPin("");
    setWrong(true);
    if (tries + 1 >= MAX_TRIES) onCancel(); // too many guesses → back to calendar
    setTries((x) => x + 1);
  }

  function press(d: string) {
    setWrong(false);
    const next = (pin + d).slice(0, 4);
    setPin(next);
    if (next.length === 4) submit(next);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 p-6">
      <Icon name="moon" size={44} className="text-primary" />
      <p className="font-semibold">{t(lang, "pin.title")}</p>
      <div className="flex gap-3">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-4 w-4 rounded-full ${i < pin.length ? "bg-primary" : "bg-line"}`} />
        ))}
      </div>
      <p className="h-5 text-sm text-accent-strong">{wrong ? t(lang, "pin.wrong") : ""}</p>
      <div className="grid grid-cols-3 gap-4">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} onClick={() => press(d)} className="h-16 w-16 rounded-full bg-white text-xl shadow-sm active:bg-secondary">{d}</button>
        ))}
        <button onClick={onCancel} className="h-16 w-16 text-sm text-primary">{t(lang, "pin.cancel")}</button>
        <button onClick={() => press("0")} className="h-16 w-16 rounded-full bg-white text-xl shadow-sm active:bg-secondary">0</button>
        <button onClick={() => setPin(pin.slice(0, -1))} className="flex h-16 w-16 items-center justify-center text-primary"><Icon name="backspace" size={24} /></button>
      </div>
    </main>
  );
}
