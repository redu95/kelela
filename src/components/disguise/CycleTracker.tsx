"use client";

// The disguise. A real, working cycle calendar. Secret entry: tap the moon 3 times quickly.
// The "note for today" also listens for her code word (silent alert, no visible change).
import Icon from "@/components/shared/Icon";
import { useMemo, useRef, useState } from "react";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";
import { api } from "@/lib/api";
import { getDeviceKey } from "@/lib/device";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

const CYCLE = 28;

export default function CycleTracker({
  lang, setLang, decoy, onSecret,
}: { lang: Lang; setLang: (l: Lang) => void; decoy: boolean; onSecret: () => void }) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = new Date(year, month, 1).getDay();

  const [period, setPeriod] = useState<Set<number>>(() => {
    const start = Math.max(1, today.getDate() - 10);
    return new Set([start, start + 1, start + 2, start + 3].filter((d) => d <= daysInMonth));
  });
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const taps = useRef<number[]>([]);

  const nextIn = useMemo(() => {
    const first = Math.min(...Array.from(period));
    if (!isFinite(first)) return CYCLE;
    const next = new Date(year, month, first + CYCLE);
    return Math.max(0, Math.ceil((next.getTime() - today.getTime()) / 86_400_000));
  }, [period, year, month, today]);

  function onMoonTap() {
    if (decoy) return;
    const now = Date.now();
    taps.current = [...taps.current.filter((x) => now - x < 1500), now];
    if (taps.current.length >= 3) { taps.current = []; onSecret(); }
  }

  function toggle(d: number) {
    setPeriod((p) => { const n = new Set(p); n.has(d) ? n.delete(d) : n.add(d); return n; });
  }

  async function saveNote() {
    if (!note.trim()) return;
    try { await api.saveNote(note, getDeviceKey()); } catch { /* look identical on failure */ }
    setNote("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const weekdays = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-5 p-5">
      <header className="flex items-center justify-between">
        <button onClick={onMoonTap} className="flex items-center gap-2 select-none" aria-label="Chereka">
          <Icon name="moon" size={32} className="text-primary" />
          <span className="text-xl font-bold">{t(lang, "tracker.title")}</span>
        </button>
        <LanguageSwitcher lang={lang} setLang={setLang} />
      </header>
      <p className="-mt-3 text-sm text-primary">{t(lang, "tracker.subtitle")}</p>

      <section className="rounded-3xl bg-gradient-to-br from-accent to-muted p-6 text-white shadow">
        <p className="text-sm opacity-90">{today.toLocaleDateString(lang === "am" ? "am-ET" : "en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
        <p className="mt-2 text-2xl font-bold">{t(lang, "tracker.nextPeriod", { n: nextIn })}</p>
      </section>

      <section className="rounded-3xl bg-white p-4 shadow-sm">
        <div className="mb-2 grid grid-cols-7 text-center text-xs text-muted">
          {weekdays.map((w, i) => <span key={i}>{w}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-sm">
          {Array.from({ length: offset }).map((_, i) => <span key={`e${i}`} />)}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
            <button
              key={d}
              onClick={() => toggle(d)}
              className={`aspect-square rounded-full ${
                period.has(d) ? "bg-accent-strong text-white" : d === today.getDate() ? "ring-2 ring-muted" : "hover:bg-secondary"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-muted">{t(lang, "tracker.tapHint")}</p>
      </section>

      <section className="rounded-3xl bg-white p-4 shadow-sm">
        <label className="text-sm font-semibold">{t(lang, "tracker.noteLabel")}</label>
        <div className="mt-2 flex gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t(lang, "tracker.notePlaceholder")}
            autoComplete="off"
            className="flex-1 rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-muted"
          />
          <button onClick={saveNote} className="rounded-xl bg-primary px-4 text-sm text-white">
            {saved ? t(lang, "tracker.saved") : t(lang, "tracker.save")}
          </button>
        </div>
      </section>

      <section className="rounded-3xl bg-secondary p-4">
        <p className="text-sm font-semibold">{t(lang, "tracker.insights")}</p>
        <p className="mt-1 text-sm text-primary">{t(lang, "tracker.insightsBody")}</p>
      </section>
    </main>
  );
}
