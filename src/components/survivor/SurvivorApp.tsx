"use client";
import BrandMark from "@/components/shared/BrandMark";
import Icon from "@/components/shared/Icon";
import { useEffect, useState } from "react";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";
import QuickExit from "@/components/shared/QuickExit";
import ReportFlow from "./ReportFlow";
import SosPanel from "./SosPanel";
import AssistantChat from "@/components/assistant/AssistantChat";
import { appOpener, type Opener } from "@/components/assistant/openers";
import { lx } from "@/components/assistant/flows";
import ProfessionalsPanel from "./ProfessionalsPanel";
import FeedPanel from "./FeedPanel";
import MyCasePanel from "./MyCasePanel";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { Lang, MyCase } from "@/lib/types";
import type { IconName } from "@/components/shared/Icon";

type Tab = "home" | "report" | "sos" | "chat" | "help" | "feed" | "case";
const TABS: Tab[] = ["home", "report", "sos", "chat", "help", "feed"];
const AUTO_LOCK_MS = 3 * 60_000;

export default function SurvivorApp({
  lang, setLang, profileId, onLock,
}: { lang: Lang; setLang: (l: Lang) => void; profileId: string; onLock: () => void }) {
  const [tab, setTab] = useState<Tab>("home");
  const [cases, setCases] = useState<MyCase[]>([]);

  // Her case status & consent requests – fetched only while unlocked, never pushed.
  useEffect(() => {
    let alive = true;
    const load = () => api.myCases(profileId).then((c) => { if (alive) setCases(c); }).catch(() => {});
    load();
    const id = setInterval(load, 5000);
    return () => { alive = false; clearInterval(id); };
  }, [profileId]);
  // The assistant may start a conversation itself (only inside the unlocked app, never a notification).
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [proactive, setProactive] = useState(true);
  const [chatOpener, setChatOpener] = useState<Opener | null>(null);
  const opener = proactive ? appOpener(cases, seen) : null;
  function openChat() {
    setChatOpener(opener);
    if (opener) setSeen((s) => new Set(s).add(opener.id));
    setTab("chat");
  }

  const pending = cases.reduce((n, c) => n + c.referrals.filter((r) => r.status === "awaiting_consent").length, 0);

  // Auto-lock back to the calendar after inactivity.
  useEffect(() => {
    let timer = setTimeout(onLock, AUTO_LOCK_MS);
    const reset = () => { clearTimeout(timer); timer = setTimeout(onLock, AUTO_LOCK_MS); };
    const events = ["pointerdown", "keydown", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, reset));
    return () => { clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, reset)); };
  }, [onLock]);

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col">
      <header className="flex items-center justify-between p-4">
        <button onClick={onLock} className="flex items-center gap-2" aria-label="Lock">
          <BrandMark size={32} />
          <span className="text-lg font-bold">ከለላ Kelela</span>
        </button>
        <LanguageSwitcher lang={lang} setLang={setLang} />
      </header>

      <main className="flex-1 px-4 pb-28">
        {tab === "home" && (
          <section className="flex flex-col gap-4">
            <div className="rounded-3xl bg-ink p-6 text-white">
              <p className="text-2xl font-bold">{t(lang, "home.greeting")}</p>
              <p className="mt-2 text-sm opacity-90">{t(lang, "home.body")}</p>
            </div>
            <button onClick={() => setTab("case")}
              className={`flex items-center justify-between rounded-3xl p-5 text-left shadow-sm ${pending ? "border-2 border-accent bg-white" : "bg-white"}`}>
              <span>
                <span className="flex items-center gap-2 font-bold"><Icon name="shieldUser" /> {t(lang, "case.title")}</span>
                <span className={`mt-1 block text-sm ${pending ? "font-semibold text-accent-strong" : "text-muted"}`}>
                  {pending ? t(lang, "case.pending", { n: pending }) : t(lang, "case.open")}
                </span>
              </span>
              {pending > 0 && <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-strong text-sm font-bold text-white">{pending}</span>}
            </button>
            {opener && (
              <button onClick={openChat} className="flex gap-3 rounded-3xl bg-white p-4 text-left shadow-sm">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"><Icon name="bot" /></span>
                <span className="text-sm">
                  <span className="block text-xs font-bold uppercase tracking-wide text-muted">Kelela Assistant</span>
                  <span className="line-clamp-2">{lx(lang, opener.say[0])}</span>
                </span>
              </button>
            )}
            <button onClick={() => setTab("sos")} className="rounded-3xl bg-accent-strong p-6 text-left text-white shadow">
              <p className="flex items-center gap-2 text-xl font-bold"><Icon name="sos" size={26} /> {t(lang, "sos.title")}</p>
            </button>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setTab("report")} className="flex items-center gap-2 rounded-2xl bg-white p-4 text-left shadow-sm"><Icon name="report" /> {t(lang, "report.title")}</button>
              <button onClick={openChat} className="flex items-center gap-2 rounded-2xl bg-white p-4 text-left shadow-sm"><Icon name="chat" /> {t(lang, "chat.title")}</button>
            </div>
            <p className="flex gap-2 rounded-2xl bg-secondary p-4 text-sm"><Icon name="key" className="shrink-0" /> {t(lang, "home.codeWordTip")}</p>
          </section>
        )}
        {tab === "report" && <ReportFlow lang={lang} profileId={profileId} />}
        {tab === "sos" && <SosPanel lang={lang} profileId={profileId} />}
        {tab === "chat" && (
          <AssistantChat lang={lang} mode="app" profileId={profileId} opener={chatOpener}
            onOpen={(x) => setTab(x)} proactive={proactive} setProactive={setProactive} />
        )}
        {tab === "help" && <ProfessionalsPanel lang={lang} />}
        {tab === "feed" && <FeedPanel lang={lang} />}
        {tab === "case" && <MyCasePanel lang={lang} profileId={profileId} cases={cases} setCases={setCases} />}
      </main>

      <QuickExit lang={lang} />

      <nav className="fixed bottom-0 left-1/2 grid w-full max-w-md -translate-x-1/2 grid-cols-6 border-t border-line bg-white">
        {TABS.map((x) => (
          <button
            key={x}
            onClick={() => (x === "chat" ? openChat() : setTab(x))}
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${tab === x ? "text-primary font-bold" : "text-muted"}`}
          >
            <span className="relative">
              <Icon name={x as IconName} size={22} />
              {x === "chat" && opener && tab !== "chat" && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-accent-strong ring-2 ring-white" />}
            </span>
            {t(lang, `nav.${x}`)}
          </button>
        ))}
      </nav>
    </div>
  );
}
